"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = exports.httpServer = exports.app = void 0;
exports.broadcastToUser = broadcastToUser;
exports.broadcastToDevice = broadcastToDevice;
exports.broadcastCallIncoming = broadcastCallIncoming;
exports.broadcastCallStateChange = broadcastCallStateChange;
exports.broadcastSocialMessage = broadcastSocialMessage;
exports.broadcastSocialConversation = broadcastSocialConversation;
exports.broadcastSocialNotification = broadcastSocialNotification;
exports.broadcastNotification = broadcastNotification;
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const config_1 = require("./core/config");
const logger_1 = require("./core/logger");
const database_1 = require("./core/database");
const routes_1 = __importDefault(require("./api/routes"));
const ollama_1 = require("./llm/ollama");
const agora_1 = require("./voice/agora");
const orchestrator_1 = require("./social/orchestrator");
const memory_1 = require("./memory/memory");
const skills_1 = require("./skills/skills");
const websocket_1 = require("@andrion/shared/protocols/websocket");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const moduleLogger = logger_1.logger.child({ module: 'server' });
// Initialize Express app
const app = (0, express_1.default)();
exports.app = app;
const httpServer = (0, http_1.createServer)(app);
exports.httpServer = httpServer;
// Initialize Socket.IO
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: config_1.config.NODE_ENV === 'development' ? '*' : false,
        methods: ['GET', 'POST'],
    },
    maxHttpBufferSize: 1024 * 1024, // 1MB
    pingTimeout: 60000,
    pingInterval: 25000,
});
exports.io = io;
// Middleware
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use((0, cors_1.default)({
    origin: config_1.config.NODE_ENV === 'development' ? '*' : false,
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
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
app.use('/api', routes_1.default);
// Health check (no auth)
app.get('/health', async (req, res) => {
    const dbHealthy = await database_1.prisma.$queryRaw `SELECT 1`.then(() => true).catch(() => false);
    const ollama = (0, ollama_1.getOllamaService)();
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
app.use((err, req, res, next) => {
    moduleLogger.error({ error: err.message, stack: err.stack }, 'Unhandled error');
    res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
});
// Store active connections
const userSockets = new Map();
const deviceSockets = new Map();
// Socket authentication middleware
io.use(async (socket, next) => {
    try {
        const token = socket.handshake.auth.token || socket.handshake.query.token;
        if (!token) {
            return next(new Error('Authentication required'));
        }
        const decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwt.secret);
        socket.userId = decoded.id;
        socket.deviceId = socket.handshake.auth.deviceId || socket.handshake.query.deviceId;
        socket.authenticated = true;
        next();
    }
    catch (error) {
        next(new Error('Invalid token'));
    }
});
io.on('connection', (socket) => {
    const { userId, deviceId } = socket;
    moduleLogger.info({ userId, deviceId, socketId: socket.id }, 'Client connected');
    // Track connection
    if (userId) {
        if (!userSockets.has(userId)) {
            userSockets.set(userId, new Set());
        }
        userSockets.get(userId).add(socket);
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
    socket.on('message', async (data) => {
        try {
            await handleWSMessage(socket, data);
        }
        catch (error) {
            moduleLogger.error({ error, socketId: socket.id }, 'WS message handling error');
            socket.emit('message', (0, websocket_1.createErrorMessage)({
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
async function handleWSMessage(socket, message) {
    const { type, payload, id: correlationId } = message;
    // Validate payload
    const validation = (0, websocket_1.validatePayload)(type, payload);
    if (!validation.success) {
        socket.emit('message', (0, websocket_1.createErrorMessage)({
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
            const { token, deviceId } = validatedPayload;
            try {
                const decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwt.secret);
                socket.userId = decoded.id;
                socket.deviceId = deviceId;
                socket.authenticated = true;
                if (deviceId) {
                    deviceSockets.set(deviceId, socket);
                    socket.join(`device:${deviceId}`);
                }
                const user = await database_1.prisma.user.findUnique({ where: { id: decoded.id } });
                const devices = await database_1.prisma.device.findMany({ where: { userId: decoded.id } });
                socket.emit('message', (0, websocket_1.createAuthResultMessage)({
                    success: true,
                    user: user ? { ...user, passwordHash: undefined } : undefined,
                    devices,
                }, correlationId));
            }
            catch {
                socket.emit('message', (0, websocket_1.createAuthResultMessage)({
                    success: false,
                    error: 'Invalid token',
                }, correlationId));
            }
            break;
        }
        case 'llm_request': {
            const ollama = (0, ollama_1.getOllamaService)();
            const request = validatedPayload;
            // Send stream start
            socket.emit('message', (0, websocket_1.createLLMStreamStartMessage)({
                requestId: correlationId,
                model: request.model || ollama.getDefaultModel(),
            }));
            try {
                for await (const chunk of ollama.streamChat(request)) {
                    socket.emit('message', (0, websocket_1.createLLMStreamChunkMessage)({
                        ...chunk,
                        requestId: correlationId,
                    }));
                }
                socket.emit('message', (0, websocket_1.createLLMStreamEndMessage)({
                    requestId: correlationId,
                    finishReason: 'stop',
                }));
            }
            catch (error) {
                const err = error;
                socket.emit('message', (0, websocket_1.createLLMErrorMessage)({
                    requestId: correlationId,
                    error: { code: 'LLM_ERROR', message: err.message, statusCode: 500 },
                }));
            }
            break;
        }
        case 'call_outgoing': {
            const agora = (0, agora_1.initializeAgora)();
            const { remoteUserId, remoteUserName, remoteAvatarUrl, isVideo } = validatedPayload;
            const call = await agora.createCall({
                userId: socket.userId,
                direction: 'outgoing',
                remoteUserId,
                remoteUserName,
                remoteAvatarUrl,
                isVideo,
            });
            socket.emit('message', (0, websocket_1.createCallStateChangeMessage)({
                callId: call.id,
                state: 'outgoing',
            }, correlationId));
            // Notify caller with call details
            socket.emit('message', (0, websocket_1.createCallIncomingMessage)({
                call,
                agoraToken: call.token,
                channelName: call.channelName,
            }));
            break;
        }
        case 'call_accept': {
            const agora = (0, agora_1.initializeAgora)();
            const { callId } = validatedPayload;
            const result = await agora.acceptCall(callId, socket.userId);
            if (result) {
                socket.emit('message', (0, websocket_1.createCallStateChangeMessage)({
                    callId,
                    state: 'connected',
                }, correlationId));
            }
            break;
        }
        case 'call_reject': {
            const agora = (0, agora_1.initializeAgora)();
            const { callId, reason } = validatedPayload;
            await agora.rejectCall(callId, socket.userId, reason);
            socket.emit('message', (0, websocket_1.createCallStateChangeMessage)({
                callId,
                state: 'ended',
            }, correlationId));
            break;
        }
        case 'call_end': {
            const agora = (0, agora_1.initializeAgora)();
            const { callId } = validatedPayload;
            await agora.endCall(callId, socket.userId);
            socket.emit('message', (0, websocket_1.createCallStateChangeMessage)({
                callId,
                state: 'ended',
            }, correlationId));
            break;
        }
        case 'memory_search': {
            const memory = (0, memory_1.initializeMemoryService)();
            const { query, userId, types, limit, threshold } = validatedPayload;
            const results = await memory.searchMemories({
                userId: userId || socket.userId,
                query,
                types,
                limit,
                threshold,
            });
            socket.emit('message', (0, websocket_1.createMemorySearchResultMessage)({
                query,
                results,
            }, correlationId));
            break;
        }
        case 'skill_invoke': {
            const { skillId, action, parameters, context } = validatedPayload;
            const skillContext = {
                userId: socket.userId,
                sessionId: context?.sessionId || 'default',
                userProfile: {},
                deviceId: socket.deviceId,
                parameters,
                conversationHistory: context?.conversationHistory || [],
                memoryService: (0, memory_1.initializeMemoryService)(),
                socialOrchestrator: (0, orchestrator_1.initializeSocialOrchestrator)(),
                agoraService: (0, agora_1.initializeAgora)(),
                ollamaService: (0, ollama_1.getOllamaService)(),
            };
            const result = await executeSkill(skillId, action, skillContext);
            socket.emit('message', (0, websocket_1.createSkillResultMessage)({
                ...result,
                invocationId: correlationId,
            }, correlationId));
            break;
        }
        case 'wake_word': {
            // Broadcast wake word to all user's devices
            if (socket.userId) {
                io.to(`user:${socket.userId}`).emit('message', createWakeWordMessage(validatedPayload));
            }
            break;
        }
        default:
            moduleLogger.warn({ type }, 'Unknown WS message type');
    }
}
// Broadcast helpers
function broadcastToUser(userId, message) {
    io.to(`user:${userId}`).emit('message', message);
}
function broadcastToDevice(deviceId, message) {
    io.to(`device:${deviceId}`).emit('message', message);
}
function broadcastCallIncoming(userId, call, token, channelName) {
    broadcastToUser(userId, (0, websocket_1.createCallIncomingMessage)({ call, agoraToken: token, channelName }));
}
function broadcastCallStateChange(userId, callId, state) {
    broadcastToUser(userId, (0, websocket_1.createCallStateChangeMessage)({ callId, state }));
}
function broadcastSocialMessage(userId, message) {
    broadcastToUser(userId, (0, websocket_1.createSocialMessageNewMessage)(message));
}
function broadcastSocialConversation(userId, conversation) {
    broadcastToUser(userId, (0, websocket_1.createSocialConversationNewMessage)(conversation));
}
function broadcastSocialNotification(userId, notification) {
    broadcastToUser(userId, (0, websocket_1.createSocialNotificationMessage)(notification));
}
function broadcastNotification(userId, notification) {
    broadcastToUser(userId, (0, websocket_1.createNotificationMessage)(notification));
}
// ============================================================================
// Server Startup
// ============================================================================
async function startServer() {
    try {
        // Initialize services
        moduleLogger.info('Initializing services...');
        const ollama = (0, ollama_1.getOllamaService)();
        await ollama.initialize();
        (0, agora_1.initializeAgora)();
        (0, orchestrator_1.initializeSocialOrchestrator)();
        (0, memory_1.initializeMemoryService)();
        // Load skills
        const skills = (0, skills_1.getSkillDefinitions)();
        moduleLogger.info({ count: skills.length }, 'Skills loaded');
        // Start periodic cleanup
        setInterval(async () => {
            const memory = (0, memory_1.initializeMemoryService)();
            await memory.cleanupExpiredMemories();
            const agora = (0, agora_1.initializeAgora)();
            await agora.cleanupStaleCalls();
        }, 5 * 60 * 1000); // Every 5 minutes
        // Start HTTP server
        httpServer.listen(config_1.config.port, config_1.config.host, () => {
            moduleLogger.info({ port: config_1.config.port, host: config_1.config.host }, 'HTTP server started');
        });
        // Start WebSocket server (same port via Socket.IO)
        moduleLogger.info({ wsPort: config_1.config.wsPort }, 'WebSocket server ready');
    }
    catch (error) {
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
