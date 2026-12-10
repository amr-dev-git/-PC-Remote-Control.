"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../core/database");
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
const encryption_1 = require("../core/encryption");
const ollama_1 = require("../llm/ollama");
const agora_1 = require("../voice/agora");
const orchestrator_1 = require("../social/orchestrator");
const memory_1 = require("../memory/memory");
const skills_1 = require("../skills/skills");
const types_1 = require("@andrion/shared/types");
const zod_1 = require("zod");
const moduleLogger = logger_1.logger.child({ module: 'api:routes' });
const router = (0, express_1.Router)();
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Missing or invalid token' });
        }
        const token = authHeader.slice(7);
        const decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwt.secret);
        req.user = decoded;
        next();
    }
    catch (error) {
        return res.status(401).json({ code: 'INVALID_TOKEN', message: 'Invalid or expired token' });
    }
};
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith('Bearer ')) {
            const token = authHeader.slice(7);
            const decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwt.secret);
            req.user = decoded;
        }
        next();
    }
    catch {
        next();
    }
};
// ============================================================================
// Validation Middleware
// ============================================================================
const validate = (schema) => (req, res, next) => {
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
router.post('/auth/register', validate(zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    name: zod_1.z.string().min(1).max(100),
})), async (req, res) => {
    const { email, password, name } = req.body;
    const existing = await database_1.prisma.user.findUnique({ where: { email } });
    if (existing) {
        return res.status(409).json({ code: 'EMAIL_EXISTS', message: 'Email already registered' });
    }
    const passwordHash = (0, encryption_1.hash)(password);
    const user = await database_1.prisma.user.create({
        data: { email, passwordHash, name },
    });
    const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email }, config_1.config.jwt.secret, {
        expiresIn: config_1.config.jwt.expiresIn,
    });
    res.status(201).json({
        token,
        user: types_1.UserProfileSchema.parse(user),
    });
});
router.post('/auth/login', validate(zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
    deviceId: zod_1.z.string().uuid().optional(),
    deviceName: zod_1.z.string().optional(),
    platform: zod_1.z.enum(['ios', 'android', 'web', 'windows', 'macos', 'linux']).optional(),
    pushToken: zod_1.z.string().optional(),
    capabilities: zod_1.z.array(zod_1.z.string()).optional(),
})), async (req, res) => {
    const { email, password, deviceId, deviceName, platform, pushToken, capabilities } = req.body;
    const user = await database_1.prisma.user.findUnique({ where: { email } });
    if (!user || !(0, encryption_1.verifyHash)(password, user.passwordHash)) {
        return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });
    }
    // Register/update device
    let device;
    if (deviceId) {
        device = await database_1.prisma.device.upsert({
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
    const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email }, config_1.config.jwt.secret, {
        expiresIn: config_1.config.jwt.expiresIn,
    });
    res.json({
        token,
        user: types_1.UserProfileSchema.parse(user),
        device: device ? types_1.DeviceSchema.parse(device) : null,
    });
});
router.post('/auth/refresh', authenticate, async (req, res) => {
    const token = jsonwebtoken_1.default.sign({ id: req.user.id, email: req.user.email }, config_1.config.jwt.secret, {
        expiresIn: config_1.config.jwt.expiresIn,
    });
    res.json({ token });
});
router.get('/auth/me', authenticate, async (req, res) => {
    const user = await database_1.prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user)
        return res.status(404).json({ code: 'NOT_FOUND', message: 'User not found' });
    res.json({ user: types_1.UserProfileSchema.parse(user) });
});
// ============================================================================
// User/Profile Routes
// ============================================================================
router.patch('/user/profile', authenticate, validate(zod_1.z.object({
    name: zod_1.z.string().min(1).max(100).optional(),
    avatarUrl: zod_1.z.string().url().optional(),
    preferences: zod_1.z.record(zod_1.z.unknown()).optional(),
})), async (req, res) => {
    const user = await database_1.prisma.user.update({
        where: { id: req.user.id },
        data: req.body,
    });
    res.json({ user: types_1.UserProfileSchema.parse(user) });
});
router.get('/user/devices', authenticate, async (req, res) => {
    const devices = await database_1.prisma.device.findMany({ where: { userId: req.user.id } });
    res.json({ devices: devices.map((d) => types_1.DeviceSchema.parse(d)) });
});
router.delete('/user/devices/:deviceId', authenticate, async (req, res) => {
    await database_1.prisma.device.deleteMany({ where: { id: req.params.deviceId, userId: req.user.id } });
    res.json({ success: true });
});
// ============================================================================
// LLM Routes
// ============================================================================
router.get('/llm/models', authenticate, async (req, res) => {
    const ollama = (0, ollama_1.getOllamaService)();
    const models = ollama.getModels();
    res.json({ models, default: ollama.getDefaultModel() });
});
router.post('/llm/models/refresh', authenticate, async (req, res) => {
    const ollama = (0, ollama_1.getOllamaService)();
    const models = await ollama.refreshModels();
    res.json({ models });
});
router.post('/llm/models/pull', authenticate, validate(zod_1.z.object({
    modelName: zod_1.z.string(),
})), async (req, res) => {
    const ollama = (0, ollama_1.getOllamaService)();
    await ollama.pullModel(req.body.modelName);
    const models = await ollama.refreshModels();
    res.json({ models });
});
router.delete('/llm/models/:modelName', authenticate, async (req, res) => {
    const ollama = (0, ollama_1.getOllamaService)();
    await ollama.deleteModel(req.params.modelName);
    const models = ollama.getModels();
    res.json({ models });
});
router.post('/llm/chat', authenticate, validate(types_1.LLMRequestSchema), async (req, res) => {
    const ollama = (0, ollama_1.getOllamaService)();
    const response = await ollama.chat(req.body);
    res.json(response);
});
router.post('/llm/chat/stream', authenticate, validate(types_1.LLMRequestSchema), async (req, res) => {
    const ollama = (0, ollama_1.getOllamaService)();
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
    }
    catch (error) {
        moduleLogger.error({ error }, 'Stream chat error');
        res.write(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`);
        res.end();
    }
});
router.post('/llm/embeddings', authenticate, validate(zod_1.z.object({
    text: zod_1.z.string(),
    model: zod_1.z.string().optional(),
})), async (req, res) => {
    const ollama = (0, ollama_1.getOllamaService)();
    const embedding = await ollama.generateEmbedding(req.body.text, req.body.model);
    res.json({ embedding });
});
// ============================================================================
// Voice/Call Routes
// ============================================================================
router.post('/calls', authenticate, validate(zod_1.z.object({
    direction: zod_1.z.enum(['outgoing']),
    remoteUserId: zod_1.z.string().uuid(),
    remoteUserName: zod_1.z.string(),
    remoteAvatarUrl: zod_1.z.string().url().optional(),
    isVideo: zod_1.z.boolean().optional(),
})), async (req, res) => {
    const agora = (0, agora_1.getAgoraService)();
    const call = await agora.createCall({
        userId: req.user.id,
        ...req.body,
    });
    res.json({ call: types_1.CallSchema.parse(call) });
});
router.get('/calls', authenticate, async (req, res) => {
    const agora = (0, agora_1.getAgoraService)();
    const [active, history] = await Promise.all([
        agora.getActiveCalls(req.user.id),
        agora.getCallHistory(req.user.id, 50),
    ]);
    res.json({ active: active.map(c => types_1.CallSchema.parse(c)), history: history.map(c => types_1.CallSchema.parse(c)) });
});
router.get('/calls/:callId', authenticate, async (req, res) => {
    const agora = (0, agora_1.getAgoraService)();
    const call = await agora.getCall(req.params.callId);
    if (!call || call.userId !== req.user.id) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Call not found' });
    }
    res.json({ call: types_1.CallSchema.parse(call) });
});
router.post('/calls/:callId/accept', authenticate, async (req, res) => {
    const agora = (0, agora_1.getAgoraService)();
    const result = await agora.acceptCall(req.params.callId, req.user.id);
    if (!result) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Call not found or cannot accept' });
    }
    res.json(result);
});
router.post('/calls/:callId/reject', authenticate, validate(zod_1.z.object({
    reason: zod_1.z.enum(['busy', 'declined', 'missed']).optional(),
})), async (req, res) => {
    const agora = (0, agora_1.getAgoraService)();
    const success = await agora.rejectCall(req.params.callId, req.user.id, req.body.reason);
    res.json({ success });
});
router.post('/calls/:callId/end', authenticate, async (req, res) => {
    const agora = (0, agora_1.getAgoraService)();
    const success = await agora.endCall(req.params.callId, req.user.id);
    res.json({ success });
});
router.get('/agora/config', authenticate, (req, res) => {
    const agora = (0, agora_1.getAgoraService)();
    res.json(agora.getClientConfig());
});
// ============================================================================
// Social Media Routes
// ============================================================================
router.get('/social/platforms', authenticate, (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    res.json({ platforms: social.getSupportedPlatforms() });
});
router.get('/social/accounts', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const accounts = await social.getUserAccounts(req.user.id);
    res.json({ accounts: accounts.map(a => types_1.SocialAccountSchema.parse(a)) });
});
router.post('/social/accounts/connect', authenticate, validate(zod_1.z.object({
    platform: zod_1.z.enum([
        'twitter', 'instagram', 'linkedin', 'facebook', 'discord',
        'telegram', 'whatsapp', 'reddit', 'youtube', 'tiktok',
        'threads', 'bluesky', 'mastodon'
    ]),
    authCode: zod_1.z.string(),
    redirectUri: zod_1.z.string().url(),
})), async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const account = await social.connectAccount(req.user.id, req.body.platform, req.body.authCode, req.body.redirectUri);
    res.json({ account: types_1.SocialAccountSchema.parse(account) });
});
router.delete('/social/accounts/:accountId', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    await social.disconnectAccount(req.params.accountId);
    res.json({ success: true });
});
router.post('/social/accounts/:accountId/sync', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const result = await social.syncAccount(req.params.accountId);
    res.json(result);
});
router.post('/social/sync-all', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const results = await social.syncAllAccounts(req.user.id);
    res.json(results);
});
// Unified inbox
router.get('/social/messages', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const { limit, offset, unreadOnly, platforms, conversationId } = req.query;
    const result = await social.getUnifiedMessages(req.user.id, {
        limit: limit ? parseInt(limit) : 50,
        offset: offset ? parseInt(offset) : 0,
        unreadOnly: unreadOnly === 'true',
        platforms: platforms ? platforms.split(',') : undefined,
        conversationId: conversationId,
    });
    res.json({ messages: result.messages.map(m => types_1.SocialMessageSchema.parse(m)), total: result.total });
});
// Unified conversations
router.get('/social/conversations', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const { limit, offset, platforms, includeArchived } = req.query;
    const result = await social.getUnifiedConversations(req.user.id, {
        limit: limit ? parseInt(limit) : 50,
        offset: offset ? parseInt(offset) : 0,
        platforms: platforms ? platforms.split(',') : undefined,
        includeArchived: includeArchived === 'true',
    });
    res.json({ conversations: result.conversations.map(c => types_1.SocialConversationSchema.parse(c)), total: result.total });
});
// Send message
router.post('/social/messages', authenticate, validate(zod_1.z.object({
    accountId: zod_1.z.string().uuid(),
    conversationId: zod_1.z.string(),
    content: zod_1.z.string(),
    media: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.enum(['image', 'video', 'audio', 'document']),
        url: zod_1.z.string().url(),
        thumbnailUrl: zod_1.z.string().url().optional(),
        mimeType: zod_1.z.string(),
        size: zod_1.z.number(),
    })).optional(),
})), async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const message = await social.sendMessage(req.body.accountId, req.body.conversationId, req.body.content, req.body.media);
    res.json({ message: types_1.SocialMessageSchema.parse(message) });
});
// Posts
router.post('/social/posts', authenticate, validate(zod_1.z.object({
    accountId: zod_1.z.string().uuid(),
    content: zod_1.z.string(),
    media: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.enum(['image', 'video', 'carousel']),
        url: zod_1.z.string().url(),
        thumbnailUrl: zod_1.z.string().url().optional(),
        altText: zod_1.z.string().optional(),
    })).optional(),
    scheduledAt: zod_1.z.string().datetime().optional(),
})), async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const scheduledAt = req.body.scheduledAt ? new Date(req.body.scheduledAt) : undefined;
    const post = await social.createPost(req.body.accountId, {
        content: req.body.content,
        media: req.body.media,
        scheduledAt,
    });
    res.json({ post: types_1.SocialPostSchema.parse(post) });
});
router.get('/social/posts', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const { accountId, status, limit, offset } = req.query;
    if (!accountId)
        return res.status(400).json({ code: 'BAD_REQUEST', message: 'accountId required' });
    const result = await social.getPosts(accountId, {
        status: status,
        limit: limit ? parseInt(limit) : 20,
        offset: offset ? parseInt(offset) : 0,
    });
    res.json({ posts: result.posts.map(p => types_1.SocialPostSchema.parse(p)), total: result.total });
});
// Notifications
router.get('/social/notifications', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const { limit, offset, unreadOnly, platforms } = req.query;
    const result = await social.getNotifications(req.user.id, {
        limit: limit ? parseInt(limit) : 50,
        offset: offset ? parseInt(offset) : 0,
        unreadOnly: unreadOnly === 'true',
        platforms: platforms ? platforms.split(',') : undefined,
    });
    res.json({ notifications: result.notifications.map(n => types_1.SocialNotificationSchema.parse(n)), total: result.total });
});
router.post('/social/notifications/:notificationId/read', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    await social.markNotificationRead(req.params.notificationId);
    res.json({ success: true });
});
router.post('/social/notifications/read-all', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const count = await social.markAllNotificationsRead(req.user.id);
    res.json({ count });
});
// Search
router.get('/social/search', authenticate, async (req, res) => {
    const social = (0, orchestrator_1.getSocialOrchestrator)();
    const { q, limit, platforms } = req.query;
    if (!q)
        return res.status(400).json({ code: 'BAD_REQUEST', message: 'Query required' });
    const messages = await social.searchMessages(req.user.id, q, {
        limit: limit ? parseInt(limit) : 20,
        platforms: platforms ? platforms.split(',') : undefined,
    });
    res.json({ messages: messages.map(m => types_1.SocialMessageSchema.parse(m)) });
});
// ============================================================================
// Memory Routes
// ============================================================================
router.post('/memory', authenticate, validate(zod_1.z.object({
    type: zod_1.z.enum(['conversation', 'fact', 'preference', 'task', 'contact', 'event']),
    content: zod_1.z.string(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
    importance: zod_1.z.number().min(0).max(1).optional(),
    expiresAt: zod_1.z.string().datetime().optional(),
    id: zod_1.z.string().uuid().optional(),
})), async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const entry = await memory.upsertMemory({
        userId: req.user.id,
        ...req.body,
        expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined,
    });
    res.json({ memory: types_1.MemoryEntrySchema.parse(entry) });
});
router.get('/memory/search', authenticate, async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const { q, types, limit, threshold } = req.query;
    if (!q)
        return res.status(400).json({ code: 'BAD_REQUEST', message: 'Query required' });
    const results = await memory.searchMemories({
        userId: req.user.id,
        query: q,
        types: types ? types.split(',') : undefined,
        limit: limit ? parseInt(limit) : 10,
        threshold: threshold ? parseFloat(threshold) : 0.7,
    });
    res.json({ memories: results });
});
router.get('/memory/by-type/:type', authenticate, async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const { limit } = req.query;
    const memories = await memory.getMemoriesByType(req.user.id, req.params.type, limit ? parseInt(limit) : 50);
    res.json({ memories: memories.map(m => types_1.MemoryEntrySchema.parse(m)) });
});
router.delete('/memory/:id', authenticate, async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const success = await memory.deleteMemory(req.params.id, req.user.id);
    res.json({ success });
});
// ============================================================================
// Conversation Context Routes
// ============================================================================
router.get('/conversations/:sessionId', authenticate, async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const context = await memory.getConversationContext(req.user.id, req.params.sessionId);
    if (!context)
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Conversation not found' });
    res.json({ context: context });
});
router.post('/conversations', authenticate, validate(zod_1.z.object({
    sessionId: zod_1.z.string().uuid(),
    messages: zod_1.z.array(zod_1.z.any()),
    activeSkills: zod_1.z.array(zod_1.z.string()).optional(),
    currentTask: zod_1.z.string().optional(),
    entities: zod_1.z.record(zod_1.z.unknown()).optional(),
    summary: zod_1.z.string().optional(),
})), async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const context = await memory.upsertConversationContext({
        userId: req.user.id,
        ...req.body,
    });
    res.json({ context });
});
router.delete('/conversations/:sessionId', authenticate, async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const success = await memory.deleteConversationContext(req.params.sessionId, req.user.id);
    res.json({ success });
});
router.post('/conversations/:sessionId/summarize', authenticate, async (req, res) => {
    const memory = (0, memory_1.getMemoryService)();
    const summary = await memory.summarizeConversation(req.user.id, req.params.sessionId);
    res.json({ summary });
});
// ============================================================================
// Skills Routes
// ============================================================================
router.get('/skills', authenticate, (req, res) => {
    res.json({ skills: (0, skills_1.getSkillDefinitions)() });
});
router.post('/skills/execute', authenticate, validate(types_1.SkillInvocationSchema), async (req, res) => {
    const { skillId, action, parameters, context } = req.body;
    // Initialize user skills if needed
    const userSkills = await (0, skills_1.initializeUserSkills)(req.user.id, context?.sessionId || 'default', {});
    const skillContext = {
        userId: req.user.id,
        sessionId: context?.sessionId || 'default',
        userProfile: {},
        deviceId: req.deviceId,
        parameters,
        conversationHistory: context?.conversationHistory || [],
        memoryService: (0, memory_1.getMemoryService)(),
        socialOrchestrator: (0, orchestrator_1.getSocialOrchestrator)(),
        agoraService: (0, agora_1.getAgoraService)(),
        ollamaService: (0, ollama_1.getOllamaService)(),
    };
    const result = await (0, skills_1.executeSkill)(skillId, action, skillContext);
    res.json(result);
});
// ============================================================================
// Health Check
// ============================================================================
router.get('/health', async (req, res) => {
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
exports.default = router;
