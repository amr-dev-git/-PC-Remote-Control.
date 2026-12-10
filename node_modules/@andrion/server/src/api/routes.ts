import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../core/database';
import { config } from '../core/config';
import { logger } from '../core/logger';
import { decrypt, encrypt, hash, verifyHash, generateToken } from '../core/encryption';
import { getOllamaService } from '../llm/ollama';
import { getAgoraService } from '../voice/agora';
import { getSocialOrchestrator } from '../social/orchestrator';
import { getMemoryService } from '../memory/memory';
import { getSkillDefinitions, executeSkill, initializeUserSkills } from '../skills/skills';
import {
  UserProfileSchema,
  DeviceSchema,
  LLMRequestSchema,
  CallSchema,
  SocialAccountSchema,
  SocialMessageSchema,
  SocialConversationSchema,
  SocialPostSchema,
  SocialNotificationSchema,
  SkillSchema,
  SkillInvocationSchema,
  MemoryEntrySchema,
  ServerConfigSchema,
} from '@andrion/shared/types';
import { z } from 'zod';

const moduleLogger = logger.child({ module: 'api:routes' });
const router = Router();

// ============================================================================
// Auth Middleware
// ============================================================================

interface AuthRequest extends Request {
  user?: { id: string; email: string };
  deviceId?: string;
}

const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Missing or invalid token' });
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, config.jwt.secret) as { id: string; email: string };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ code: 'INVALID_TOKEN', message: 'Invalid or expired token' });
  }
};

const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const decoded = jwt.verify(token, config.jwt.secret) as { id: string; email: string };
      req.user = decoded;
    }
    next();
  } catch {
    next();
  }
};

// ============================================================================
// Validation Middleware
// ============================================================================

const validate = (schema: z.ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Invalid request body',
      details: result.error.flatten(),
    });
  }
  req.body = result.data;
  next();
};

// ============================================================================
// Auth Routes
// ============================================================================

router.post('/auth/register', validate(z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100),
})), async (req: Request, res: Response) => {
  const { email, password, name } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ code: 'EMAIL_EXISTS', message: 'Email already registered' });
  }

  const passwordHash = hash(password);
  const user = await prisma.user.create({
    data: { email, passwordHash, name },
  });

  const token = jwt.sign({ id: user.id, email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'],
  });

  res.status(201).json({
    token,
    user: UserProfileSchema.parse(user),
  });
});

router.post('/auth/login', validate(z.object({
  email: z.string().email(),
  password: z.string(),
  deviceId: z.string().uuid().optional(),
  deviceName: z.string().optional(),
  platform: z.enum(['ios', 'android', 'web', 'windows', 'macos', 'linux']).optional(),
  pushToken: z.string().optional(),
  capabilities: z.array(z.string()).optional(),
})), async (req: AuthRequest, res: Response) => {
  const { email, password, deviceId, deviceName, platform, pushToken, capabilities } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyHash(password, user.passwordHash)) {
    return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });
  }

  // Register/update device
  let device;
  if (deviceId) {
    device = await prisma.device.upsert({
      where: { id: deviceId },
      create: {
        id: deviceId,
        userId: user.id,
        name: deviceName || 'Unknown Device',
        platform: platform || 'web',
        pushToken,
        capabilities: capabilities || [],
      },
      update: {
        lastActiveAt: new Date(),
        pushToken: pushToken || undefined,
        capabilities: capabilities || [],
      },
    });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'],
  });

  res.json({
    token,
    user: UserProfileSchema.parse(user),
    device: device ? DeviceSchema.parse(device) : null,
  });
});

router.post('/auth/refresh', authenticate, async (req: AuthRequest, res: Response) => {
  const token = jwt.sign({ id: req.user!.id, email: req.user!.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'],
  });
  res.json({ token });
});

router.get('/auth/me', authenticate, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) return res.status(404).json({ code: 'NOT_FOUND', message: 'User not found' });
  res.json({ user: UserProfileSchema.parse(user) });
});

// ============================================================================
// User/Profile Routes
// ============================================================================

router.patch('/user/profile', authenticate, validate(z.object({
  name: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional(),
  preferences: z.record(z.unknown()).optional(),
})), async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: req.body,
  });
  res.json({ user: UserProfileSchema.parse(user) });
});

router.get('/user/devices', authenticate, async (req: AuthRequest, res: Response) => {
  const devices = await prisma.device.findMany({ where: { userId: req.user!.id } });
  res.json({ devices: devices.map((d) => DeviceSchema.parse(d)) });
});

router.delete('/user/devices/:deviceId', authenticate, async (req: AuthRequest, res: Response) => {
  await prisma.device.deleteMany({ where: { id: req.params.deviceId, userId: req.user!.id } });
  res.json({ success: true });
});

// ============================================================================
// LLM Routes
// ============================================================================

router.get('/llm/models', authenticate, async (req: AuthRequest, res: Response) => {
  const ollama = getOllamaService();
  const models = ollama.getModels();
  res.json({ models, default: ollama.getDefaultModel() });
});

router.post('/llm/models/refresh', authenticate, async (req: AuthRequest, res: Response) => {
  const ollama = getOllamaService();
  const models = await ollama.refreshModels();
  res.json({ models });
});

router.post('/llm/models/pull', authenticate, validate(z.object({
  modelName: z.string(),
})), async (req: AuthRequest, res: Response) => {
  const ollama = getOllamaService();
  await ollama.pullModel(req.body.modelName);
  const models = await ollama.refreshModels();
  res.json({ models });
});

router.delete('/llm/models/:modelName', authenticate, async (req: AuthRequest, res: Response) => {
  const ollama = getOllamaService();
  await ollama.deleteModel(req.params.modelName);
  const models = ollama.getModels();
  res.json({ models });
});

router.post('/llm/chat', authenticate, validate(LLMRequestSchema), async (req: AuthRequest, res: Response) => {
  const ollama = getOllamaService();
  const response = await ollama.chat(req.body);
  res.json(response);
});

router.post('/llm/chat/stream', authenticate, validate(LLMRequestSchema), async (req: AuthRequest, res: Response) => {
  const ollama = getOllamaService();

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    for await (const chunk of ollama.streamChat(req.body)) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    moduleLogger.error({ error }, 'Stream chat error');
    res.write(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`);
    res.end();
  }
});

router.post('/llm/embeddings', authenticate, validate(z.object({
  text: z.string(),
  model: z.string().optional(),
})), async (req: AuthRequest, res: Response) => {
  const ollama = getOllamaService();
  const embedding = await ollama.generateEmbedding(req.body.text, req.body.model);
  res.json({ embedding });
});

// ============================================================================
// Voice/Call Routes
// ============================================================================

router.post('/calls', authenticate, validate(z.object({
  direction: z.enum(['outgoing']),
  remoteUserId: z.string().uuid(),
  remoteUserName: z.string(),
  remoteAvatarUrl: z.string().url().optional(),
  isVideo: z.boolean().optional(),
})), async (req: AuthRequest, res: Response) => {
  const agora = getAgoraService();
  const call = await agora.createCall({
    userId: req.user!.id,
    ...req.body,
  });
  res.json({ call: CallSchema.parse(call) });
});

router.get('/calls', authenticate, async (req: AuthRequest, res: Response) => {
  const agora = getAgoraService();
  const [active, history] = await Promise.all([
    agora.getActiveCalls(req.user!.id),
    agora.getCallHistory(req.user!.id, 50),
  ]);
  res.json({ active: active.map(c => CallSchema.parse(c)), history: history.map(c => CallSchema.parse(c)) });
});

router.get('/calls/:callId', authenticate, async (req: AuthRequest, res: Response) => {
  const agora = getAgoraService();
  const call = await agora.getCall(req.params.callId);
  if (!call || call.userId !== req.user!.id) {
    return res.status(404).json({ code: 'NOT_FOUND', message: 'Call not found' });
  }
  res.json({ call: CallSchema.parse(call) });
});

router.post('/calls/:callId/accept', authenticate, async (req: AuthRequest, res: Response) => {
  const agora = getAgoraService();
  const result = await agora.acceptCall(req.params.callId, req.user!.id);
  if (!result) {
    return res.status(404).json({ code: 'NOT_FOUND', message: 'Call not found or cannot accept' });
  }
  res.json(result);
});

router.post('/calls/:callId/reject', authenticate, validate(z.object({
  reason: z.enum(['busy', 'declined', 'missed']).optional(),
})), async (req: AuthRequest, res: Response) => {
  const agora = getAgoraService();
  const success = await agora.rejectCall(req.params.callId, req.user!.id, req.body.reason);
  res.json({ success });
});

router.post('/calls/:callId/end', authenticate, async (req: AuthRequest, res: Response) => {
  const agora = getAgoraService();
  const success = await agora.endCall(req.params.callId, req.user!.id);
  res.json({ success });
});

router.get('/agora/config', authenticate, (req: AuthRequest, res: Response) => {
  const agora = getAgoraService();
  res.json(agora.getClientConfig());
});

// ============================================================================
// Social Media Routes
// ============================================================================

router.get('/social/platforms', authenticate, (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  res.json({ platforms: social.getSupportedPlatforms() });
});

router.get('/social/accounts', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const accounts = await social.getUserAccounts(req.user!.id);
  res.json({ accounts: accounts.map(a => SocialAccountSchema.parse(a)) });
});

router.post('/social/accounts/connect', authenticate, validate(z.object({
  platform: z.enum([
    'twitter', 'instagram', 'linkedin', 'facebook', 'discord',
    'telegram', 'whatsapp', 'reddit', 'youtube', 'tiktok',
    'threads', 'bluesky', 'mastodon'
  ]),
  authCode: z.string(),
  redirectUri: z.string().url(),
})), async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const account = await social.connectAccount(req.user!.id, req.body.platform, req.body.authCode, req.body.redirectUri);
  res.json({ account: SocialAccountSchema.parse(account) });
});

router.delete('/social/accounts/:accountId', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  await social.disconnectAccount(req.params.accountId);
  res.json({ success: true });
});

router.post('/social/accounts/:accountId/sync', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const result = await social.syncAccount(req.params.accountId);
  res.json(result);
});

router.post('/social/sync-all', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const results = await social.syncAllAccounts(req.user!.id);
  res.json(results);
});

// Unified inbox
router.get('/social/messages', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const { limit, offset, unreadOnly, platforms, conversationId } = req.query;
  const result = await social.getUnifiedMessages(req.user!.id, {
    limit: limit ? parseInt(limit as string) : 50,
    offset: offset ? parseInt(offset as string) : 0,
    unreadOnly: unreadOnly === 'true',
    platforms: platforms ? (platforms as string).split(',') as any : undefined,
    conversationId: conversationId as string,
  });
  res.json({ messages: result.messages.map(m => SocialMessageSchema.parse(m)), total: result.total });
});

// Unified conversations
router.get('/social/conversations', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const { limit, offset, platforms, includeArchived } = req.query;
  const result = await social.getUnifiedConversations(req.user!.id, {
    limit: limit ? parseInt(limit as string) : 50,
    offset: offset ? parseInt(offset as string) : 0,
    platforms: platforms ? (platforms as string).split(',') as any : undefined,
    includeArchived: includeArchived === 'true',
  });
  res.json({ conversations: result.conversations.map(c => SocialConversationSchema.parse(c)), total: result.total });
});

// Send message
router.post('/social/messages', authenticate, validate(z.object({
  accountId: z.string().uuid(),
  conversationId: z.string(),
  content: z.string(),
  media: z.array(z.object({
    type: z.enum(['image', 'video', 'audio', 'document']),
    url: z.string().url(),
    thumbnailUrl: z.string().url().optional(),
    mimeType: z.string(),
    size: z.number(),
  })).optional(),
})), async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const message = await social.sendMessage(req.body.accountId, req.body.conversationId, req.body.content, req.body.media);
  res.json({ message: SocialMessageSchema.parse(message) });
});

// Posts
router.post('/social/posts', authenticate, validate(z.object({
  accountId: z.string().uuid(),
  content: z.string(),
  media: z.array(z.object({
    type: z.enum(['image', 'video', 'carousel']),
    url: z.string().url(),
    thumbnailUrl: z.string().url().optional(),
    altText: z.string().optional(),
  })).optional(),
  scheduledAt: z.string().datetime().optional(),
})), async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const scheduledAt = req.body.scheduledAt ? new Date(req.body.scheduledAt) : undefined;
  const post = await social.createPost(req.body.accountId, {
    content: req.body.content,
    media: req.body.media,
    scheduledAt,
  });
  res.json({ post: SocialPostSchema.parse(post) });
});

router.get('/social/posts', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const { accountId, status, limit, offset } = req.query;
  if (!accountId) return res.status(400).json({ code: 'BAD_REQUEST', message: 'accountId required' });
  const result = await social.getPosts(accountId as string, {
    status: status as any,
    limit: limit ? parseInt(limit as string) : 20,
    offset: offset ? parseInt(offset as string) : 0,
  });
  res.json({ posts: result.posts.map(p => SocialPostSchema.parse(p)), total: result.total });
});

// Notifications
router.get('/social/notifications', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const { limit, offset, unreadOnly, platforms } = req.query;
  const result = await social.getNotifications(req.user!.id, {
    limit: limit ? parseInt(limit as string) : 50,
    offset: offset ? parseInt(offset as string) : 0,
    unreadOnly: unreadOnly === 'true',
    platforms: platforms ? (platforms as string).split(',') as any : undefined,
  });
  res.json({ notifications: result.notifications.map(n => SocialNotificationSchema.parse(n)), total: result.total });
});

router.post('/social/notifications/:notificationId/read', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  await social.markNotificationRead(req.params.notificationId);
  res.json({ success: true });
});

router.post('/social/notifications/read-all', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const count = await social.markAllNotificationsRead(req.user!.id);
  res.json({ count });
});

// Search
router.get('/social/search', authenticate, async (req: AuthRequest, res: Response) => {
  const social = getSocialOrchestrator();
  const { q, limit, platforms } = req.query;
  if (!q) return res.status(400).json({ code: 'BAD_REQUEST', message: 'Query required' });
  const messages = await social.searchMessages(req.user!.id, q as string, {
    limit: limit ? parseInt(limit as string) : 20,
    platforms: platforms ? (platforms as string).split(',') as any : undefined,
  });
  res.json({ messages: messages.map(m => SocialMessageSchema.parse(m)) });
});

// ============================================================================
// Memory Routes
// ============================================================================

router.post('/memory', authenticate, validate(z.object({
  type: z.enum(['conversation', 'fact', 'preference', 'task', 'contact', 'event']),
  content: z.string(),
  metadata: z.record(z.unknown()).optional(),
  importance: z.number().min(0).max(1).optional(),
  expiresAt: z.string().datetime().optional(),
  id: z.string().uuid().optional(),
})), async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const entry = await memory.upsertMemory({
    userId: req.user!.id,
    ...req.body,
    expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined,
  });
  res.json({ memory: MemoryEntrySchema.parse(entry) });
});

router.get('/memory/search', authenticate, async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const { q, types, limit, threshold } = req.query;
  if (!q) return res.status(400).json({ code: 'BAD_REQUEST', message: 'Query required' });
  const results = await memory.searchMemories({
    userId: req.user!.id,
    query: q as string,
    types: types ? (types as string).split(',') as any : undefined,
    limit: limit ? parseInt(limit as string) : 10,
    threshold: threshold ? parseFloat(threshold as string) : 0.7,
  });
  res.json({ memories: results });
});

router.get('/memory/by-type/:type', authenticate, async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const { limit } = req.query;
  const memories = await memory.getMemoriesByType(req.user!.id, req.params.type as any, limit ? parseInt(limit as string) : 50);
  res.json({ memories: memories.map(m => MemoryEntrySchema.parse(m)) });
});

router.delete('/memory/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const success = await memory.deleteMemory(req.params.id, req.user!.id);
  res.json({ success });
});

// ============================================================================
// Conversation Context Routes
// ============================================================================

router.get('/conversations/:sessionId', authenticate, async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const context = await memory.getConversationContext(req.user!.id, req.params.sessionId);
  if (!context) return res.status(404).json({ code: 'NOT_FOUND', message: 'Conversation not found' });
  res.json({ context: context });
});

router.post('/conversations', authenticate, validate(z.object({
  sessionId: z.string().uuid(),
  messages: z.array(z.any()),
  activeSkills: z.array(z.string()).optional(),
  currentTask: z.string().optional(),
  entities: z.record(z.unknown()).optional(),
  summary: z.string().optional(),
})), async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const context = await memory.upsertConversationContext({
    userId: req.user!.id,
    ...req.body,
  });
  res.json({ context });
});

router.delete('/conversations/:sessionId', authenticate, async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const success = await memory.deleteConversationContext(req.params.sessionId, req.user!.id);
  res.json({ success });
});

router.post('/conversations/:sessionId/summarize', authenticate, async (req: AuthRequest, res: Response) => {
  const memory = getMemoryService();
  const summary = await memory.summarizeConversation(req.user!.id, req.params.sessionId);
  res.json({ summary });
});

// ============================================================================
// Skills Routes
// ============================================================================

router.get('/skills', authenticate, (req: AuthRequest, res: Response) => {
  res.json({ skills: getSkillDefinitions() });
});

router.post('/skills/execute', authenticate, validate(SkillInvocationSchema), async (req: AuthRequest, res: Response) => {
  const { skillId, action, parameters, context } = req.body;

  // Initialize user skills if needed
  const userSkills = await initializeUserSkills(req.user!.id, context?.sessionId || 'default', {});

  const skillContext = {
    userId: req.user!.id,
    sessionId: context?.sessionId || 'default',
    userProfile: {},
    deviceId: req.deviceId,
    parameters,
    conversationHistory: context?.conversationHistory || [],
    memoryService: getMemoryService(),
    socialOrchestrator: getSocialOrchestrator(),
    agoraService: getAgoraService(),
    ollamaService: getOllamaService(),
  };

  const result = await executeSkill(skillId, action, skillContext);
  res.json(result);
});

// ============================================================================
// Health Check
// ============================================================================

router.get('/health', async (req: Request, res: Response) => {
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

export default router;