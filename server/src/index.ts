import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './core/config';
import { logger } from './core/logger';
import { prisma } from './core/database';
import routes from './api/routes';
import { getOllamaService } from './llm/ollama';
import { initializeAgora } from './voice/agora';
import { initializeSocialOrchestrator } from './social/orchestrator';
import { initializeMemoryService } from './memory/memory';
import { getSkillDefinitions } from './skills/skills';
import {
  WSMessage,
  WSMessageType,
  validatePayload,
  createAuthResultMessage,
  createLLMResponseMessage,
  createLLMStreamStartMessage,
  createLLMStreamChunkMessage,
  createLLMStreamEndMessage,
  createLLMErrorMessage,
  createCallIncomingMessage,
  createCallStateChangeMessage,
  createSocialMessageNewMessage,
  createSocialConversationNewMessage,
  createSocialNotificationMessage,
  createMemorySearchResultMessage,
  createSkillResultMessage,
  createNotificationMessage,
  createErrorMessage,
} from '@andrion/shared/protocols/websocket';
import jwt from 'jsonwebtoken';

const moduleLogger = logger.child({ module: 'server' });

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: config.NODE_ENV === 'development' ? '*' : false,
    methods: ['GET', 'POST'],
  },
  maxHttpBufferSize: 1024 * 1024, // 1MB
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: config.NODE_ENV === 'development' ? '*' : false,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per windowMs
  message: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    moduleLogger.debug({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration,
      ip: req.ip,
    }, 'HTTP Request');
  });
  next();
});

// API Routes
app.use('/api', routes);

// Health check (no auth)
app.get('/health', async (req, res) => {
  const dbHealthy = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
  const ollama = getOllamaService();
  const ollamaHealthy = await ollama.checkHealth();

  res.json({
    status: dbHealthy && ollamaHealthy ? 'healthy' : 'degraded',
    database: dbHealthy ? 'healthy' : 'unhealthy',
    ollama: ollamaHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ code: 'NOT_FOUND', message: 'Endpoint not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  moduleLogger.error({ error: err.message, stack: err.stack }, 'Unhandled error');
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
});

// ============================================================================
// WebSocket Handling
// ============================================================================

interface AuthenticatedSocket extends Socket {
  userId?: string;
  deviceId?: string;
  authenticated?: boolean;
}

// Store active connections
const userSockets = new Map<string, Set<AuthenticatedSocket>>();
const deviceSockets = new Map<string, AuthenticatedSocket>();

// Socket authentication middleware
io.use(async (socket: AuthenticatedSocket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = jwt.verify(token as string, config.jwt.secret) as { id: string; email: string };
    socket.userId = decoded.id;
    socket.deviceId = socket.handshake.auth.deviceId || socket.handshake.query.deviceId as string;
    socket.authenticated = true;
    next();
  } catch (error) {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket: AuthenticatedSocket) => {
  const { userId, deviceId } = socket;
  moduleLogger.info({ userId, deviceId, socketId: socket.id }, 'Client connected');

  // Track connection
  if (userId) {
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId)!.add(socket);
  }
  if (deviceId) {
    deviceSockets.set(deviceId, socket);
  }

  // Join user room for broadcasting
  if (userId) {
    socket.join(`user:${userId}`);
  }
  if (deviceId) {
    socket.join(`device:${deviceId}`);
  }

  // Handle messages
  socket.on('message', async (data: WSMessage) => {
    try {
      await handleWSMessage(socket, data);
    } catch (error) {
      moduleLogger.error({ error, socketId: socket.id }, 'WS message handling error');
      socket.emit('message', createErrorMessage({
        code: 'INTERNAL_ERROR',
        message: 'Message processing failed',
        statusCode: 500,
      }, data.id));
    }
  });

  // Handle ping/pong
  socket.on('ping', () => {
    socket.emit('pong');
  });

  // Handle disconnect
  socket.on('disconnect', (reason) => {
    moduleLogger.info({ userId, deviceId, socketId: socket.id, reason }, 'Client disconnected');

    if (userId) {
      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket);
        if (sockets.size === 0) {
          userSockets.delete(userId);
        }
      }
    }
    if (deviceId) {
      deviceSockets.delete(deviceId);
    }
  });
});

// WebSocket message handler
async function handleWSMessage(socket: AuthenticatedSocket, message: WSMessage) {
  const { type, payload, id: correlationId } = message;

  // Validate payload
  const validation = validatePayload(type, payload);
  if (!validation.success) {
    socket.emit('message', createErrorMessage({
      code: 'VALIDATION_ERROR',
      message: 'Invalid payload',
      details: validation.error?.flatten(),
      statusCode: 400,
    }, correlationId));
    return;
  }

  const validatedPayload = validation.data;

  switch (type) {
    case 'auth': {
      // Re-authenticate (for token refresh)
      const { token, deviceId } = validatedPayload as { token: string; deviceId: string };
      try {
        const decoded = jwt.verify(token, config.jwt.secret) as { id: string; email: string };
        socket.userId = decoded.id;
        socket.deviceId = deviceId;
        socket.authenticated = true;

        if (deviceId) {
          deviceSockets.set(deviceId, socket);
          socket.join(`device:${deviceId}`);
        }

        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        const devices = await prisma.device.findMany({ where: { userId: decoded.id } });

        socket.emit('message', createAuthResultMessage({
          success: true,
          user: user ? { ...user, passwordHash: undefined } : undefined,
          devices,
        }, correlationId));
      } catch {
        socket.emit('message', createAuthResultMessage({
          success: false,
          error: 'Invalid token',
        }, correlationId));
      }
      break;
    }

    case 'llm_request': {
      const ollama = getOllamaService();
      const request = validatedPayload as any;

      // Send stream start
      socket.emit('message', createLLMStreamStartMessage({
        requestId: correlationId,
        model: request.model || ollama.getDefaultModel(),
      }));

      try {
        for await (const chunk of ollama.streamChat(request)) {
          socket.emit('message', createLLMStreamChunkMessage({
            ...chunk,
            requestId: correlationId,
          }));
        }

        socket.emit('message', createLLMStreamEndMessage({
          requestId: correlationId,
          finishReason: 'stop',
        }));
      } catch (error) {
        const err = error as Error;
        socket.emit('message', createLLMErrorMessage({
          requestId: correlationId,
          error: { code: 'LLM_ERROR', message: err.message, statusCode: 500 },
        }));
      }
      break;
    }

    case 'call_outgoing': {
      const agora = initializeAgora();
      const { remoteUserId, remoteUserName, remoteAvatarUrl, isVideo } = validatedPayload as any;

      const call = await agora.createCall({
        userId: socket.userId!,
        direction: 'outgoing',
        remoteUserId,
        remoteUserName,
        remoteAvatarUrl,
        isVideo,
      });

      socket.emit('message', createCallStateChangeMessage({
        callId: call.id,
        state: 'outgoing',
      }, correlationId));

      // Notify caller with call details
      socket.emit('message', createCallIncomingMessage({
        call,
        agoraToken: call.token,
        channelName: call.channelName,
      }));
      break;
    }

    case 'call_accept': {
      const agora = initializeAgora();
      const { callId } = validatedPayload as { callId: string };

      const result = await agora.acceptCall(callId, socket.userId!);
      if (result) {
        socket.emit('message', createCallStateChangeMessage({
          callId,
          state: 'connected',
        }, correlationId));
      }
      break;
    }

    case 'call_reject': {
      const agora = initializeAgora();
      const { callId, reason } = validatedPayload as { callId: string; reason?: string };

      await agora.rejectCall(callId, socket.userId!, reason as any);
      socket.emit('message', createCallStateChangeMessage({
        callId,
        state: 'ended',
      }, correlationId));
      break;
    }

    case 'call_end': {
      const agora = initializeAgora();
      const { callId } = validatedPayload as { callId: string };

      await agora.endCall(callId, socket.userId!);
      socket.emit('message', createCallStateChangeMessage({
        callId,
        state: 'ended',
      }, correlationId));
      break;
    }

    case 'memory_search': {
      const memory = initializeMemoryService();
      const { query, userId, types, limit, threshold } = validatedPayload as any;

      const results = await memory.searchMemories({
        userId: userId || socket.userId!,
        query,
        types,
        limit,
        threshold,
      });

      socket.emit('message', createMemorySearchResultMessage({
        query,
        results,
      }, correlationId));
      break;
    }

    case 'skill_invoke': {
      const { skillId, action, parameters, context } = validatedPayload as any;

      const skillContext = {
        userId: socket.userId!,
        sessionId: context?.sessionId || 'default',
        userProfile: {},
        deviceId: socket.deviceId,
        parameters,
        conversationHistory: context?.conversationHistory || [],
        memoryService: initializeMemoryService(),
        socialOrchestrator: initializeSocialOrchestrator(),
        agoraService: initializeAgora(),
        ollamaService: getOllamaService(),
      };

      const result = await executeSkill(skillId, action, skillContext);

      socket.emit('message', createSkillResultMessage({
        ...result,
        invocationId: correlationId,
      }, correlationId));
      break;
    }

    case 'wake_word': {
      // Broadcast wake word to all user's devices
      if (socket.userId) {
        io.to(`user:${socket.userId}`).emit('message', createWakeWordMessage(validatedPayload as any));
      }
      break;
    }

    default:
      moduleLogger.warn({ type }, 'Unknown WS message type');
  }
}

// Broadcast helpers
export function broadcastToUser(userId: string, message: WSMessage) {
  io.to(`user:${userId}`).emit('message', message);
}

export function broadcastToDevice(deviceId: string, message: WSMessage) {
  io.to(`device:${deviceId}`).emit('message', message);
}

export function broadcastCallIncoming(userId: string, call: any, token: string, channelName: string) {
  broadcastToUser(userId, createCallIncomingMessage({ call, agoraToken: token, channelName }));
}

export function broadcastCallStateChange(userId: string, callId: string, state: any) {
  broadcastToUser(userId, createCallStateChangeMessage({ callId, state }));
}

export function broadcastSocialMessage(userId: string, message: any) {
  broadcastToUser(userId, createSocialMessageNewMessage(message));
}

export function broadcastSocialConversation(userId: string, conversation: any) {
  broadcastToUser(userId, createSocialConversationNewMessage(conversation));
}

export function broadcastSocialNotification(userId: string, notification: any) {
  broadcastToUser(userId, createSocialNotificationMessage(notification));
}

export function broadcastNotification(userId: string, notification: any) {
  broadcastToUser(userId, createNotificationMessage(notification));
}

// ============================================================================
// Server Startup
// ============================================================================

async function startServer() {
  try {
    // Initialize services
    moduleLogger.info('Initializing services...');

    const ollama = getOllamaService();
    await ollama.initialize();

    initializeAgora();
    initializeSocialOrchestrator();
    initializeMemoryService();

    // Load skills
    const skills = getSkillDefinitions();
    moduleLogger.info({ count: skills.length }, 'Skills loaded');

    // Start periodic cleanup
    setInterval(async () => {
      const memory = initializeMemoryService();
      await memory.cleanupExpiredMemories();

      const agora = initializeAgora();
      await agora.cleanupStaleCalls();
    }, 5 * 60 * 1000); // Every 5 minutes

    // Start HTTP server
    httpServer.listen(config.port, config.host, () => {
      moduleLogger.info({ port: config.port, host: config.host }, 'HTTP server started');
    });

    // Start WebSocket server (same port via Socket.IO)
    moduleLogger.info({ wsPort: config.wsPort }, 'WebSocket server ready');

  } catch (error) {
    moduleLogger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  moduleLogger.info('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    moduleLogger.info('HTTP server closed');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    moduleLogger.error('Forced shutdown');
    process.exit(1);
  }, 10000);
});

process.on('SIGINT', async () => {
  moduleLogger.info('SIGINT received, shutting down gracefully');
  httpServer.close(() => {
    moduleLogger.info('HTTP server closed');
    process.exit(0);
  });
});

// Start the server
startServer();

export { app, httpServer, io, broadcastToUser, broadcastToDevice };