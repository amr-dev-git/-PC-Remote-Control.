"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientConfigSchema = exports.ServerConfigSchema = exports.WSMessageSchema = exports.WSMessageTypeSchema = exports.PaginatedResponseSchema = exports.APIErrorSchema = exports.SkillResultSchema = exports.SkillInvocationSchema = exports.SkillSchema = exports.ConversationContextSchema = exports.MemoryEntrySchema = exports.SocialNotificationSchema = exports.SocialPostSchema = exports.SocialConversationSchema = exports.SocialMessageSchema = exports.SocialAccountSchema = exports.SocialPlatformSchema = exports.WakeWordEventSchema = exports.VoiceActivitySchema = exports.AgoraConfigSchema = exports.CallSchema = exports.CallDirectionSchema = exports.CallStateSchema = exports.LLMStreamChunkSchema = exports.LLMResponseSchema = exports.LLMRequestSchema = exports.LLMMessageSchema = exports.LLMModelSchema = exports.DeviceSchema = exports.UserProfileSchema = void 0;
exports.createWSMessage = createWSMessage;
const zod_1 = require("zod");
// ============================================================================
// Core Types
// ============================================================================
exports.UserProfileSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    name: zod_1.z.string(),
    avatarUrl: zod_1.z.string().url().optional(),
    preferences: zod_1.z.record(zod_1.z.unknown()),
    createdAt: zod_1.z.string().datetime(),
    updatedAt: zod_1.z.string().datetime(),
});
exports.DeviceSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid(),
    name: zod_1.z.string(),
    platform: zod_1.z.enum(['ios', 'android', 'web', 'windows', 'macos', 'linux']),
    pushToken: zod_1.z.string().optional(),
    lastActiveAt: zod_1.z.string().datetime(),
    capabilities: zod_1.z.array(zod_1.z.string()),
});
// ============================================================================
// LLM Types
// ============================================================================
exports.LLMModelSchema = zod_1.z.object({
    id: zod_1.z.string(),
    name: zod_1.z.string(),
    size: zod_1.z.string(), // e.g., "8B", "70B"
    quantization: zod_1.z.string(), // e.g., "q4_K_M", "fp16"
    capabilities: zod_1.z.array(zod_1.z.enum(['chat', 'completion', 'tools', 'vision', 'embedding'])),
    contextWindow: zod_1.z.number(),
    loaded: zod_1.z.boolean(),
});
exports.LLMMessageSchema = zod_1.z.object({
    role: zod_1.z.enum(['system', 'user', 'assistant', 'tool']),
    content: zod_1.z.string(),
    toolCalls: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        type: zod_1.z.literal('function'),
        function: zod_1.z.object({
            name: zod_1.z.string(),
            arguments: zod_1.z.string(),
        }),
    })).optional(),
    toolCallId: zod_1.z.string().optional(),
    timestamp: zod_1.z.string().datetime(),
});
exports.LLMRequestSchema = zod_1.z.object({
    model: zod_1.z.string(),
    messages: zod_1.z.array(exports.LLMMessageSchema),
    temperature: zod_1.z.number().min(0).max(2).optional(),
    maxTokens: zod_1.z.number().optional(),
    stream: zod_1.z.boolean().optional(),
    tools: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.literal('function'),
        function: zod_1.z.object({
            name: zod_1.z.string(),
            description: zod_1.z.string(),
            parameters: zod_1.z.record(zod_1.z.unknown()),
        }),
    })).optional(),
    toolChoice: zod_1.z.union([zod_1.z.literal('auto'), zod_1.z.literal('none'), zod_1.z.object({
            type: zod_1.z.literal('function'),
            function: zod_1.z.object({ name: zod_1.z.string() }),
        })]).optional(),
});
exports.LLMResponseSchema = zod_1.z.object({
    id: zod_1.z.string(),
    model: zod_1.z.string(),
    choices: zod_1.z.array(zod_1.z.object({
        index: zod_1.z.number(),
        message: exports.LLMMessageSchema,
        finishReason: zod_1.z.enum(['stop', 'length', 'tool_calls', 'error']),
    })),
    usage: zod_1.z.object({
        promptTokens: zod_1.z.number(),
        completionTokens: zod_1.z.number(),
        totalTokens: zod_1.z.number(),
    }).optional(),
});
exports.LLMStreamChunkSchema = zod_1.z.object({
    id: zod_1.z.string(),
    model: zod_1.z.string(),
    choices: zod_1.z.array(zod_1.z.object({
        index: zod_1.z.number(),
        delta: zod_1.z.object({
            role: zod_1.z.enum(['assistant']).optional(),
            content: zod_1.z.string().optional(),
            toolCalls: zod_1.z.array(zod_1.z.object({
                index: zod_1.z.number(),
                id: zod_1.z.string(),
                type: zod_1.z.literal('function'),
                function: zod_1.z.object({
                    name: zod_1.z.string().optional(),
                    arguments: zod_1.z.string().optional(),
                }),
            })).optional(),
        }),
        finishReason: zod_1.z.enum(['stop', 'length', 'tool_calls', 'error']).nullable(),
    })),
});
// ============================================================================
// Voice/Calling Types (Agora RTC)
// ============================================================================
exports.CallStateSchema = zod_1.z.enum([
    'idle',
    'incoming',
    'outgoing',
    'connecting',
    'connected',
    'hold',
    'ending',
    'ended',
    'failed',
]);
exports.CallDirectionSchema = zod_1.z.enum(['incoming', 'outgoing']);
exports.CallSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid(),
    direction: exports.CallDirectionSchema,
    state: exports.CallStateSchema,
    remoteUserId: zod_1.z.string().optional(),
    remoteUserName: zod_1.z.string().optional(),
    remoteAvatarUrl: zod_1.z.string().url().optional(),
    channelName: zod_1.z.string(),
    token: zod_1.z.string(),
    startedAt: zod_1.z.string().datetime(),
    connectedAt: zod_1.z.string().datetime().optional(),
    endedAt: zod_1.z.string().datetime().optional(),
    duration: zod_1.z.number().optional(), // seconds
    recordingUrl: zod_1.z.string().url().optional(),
    transcript: zod_1.z.string().optional(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.AgoraConfigSchema = zod_1.z.object({
    appId: zod_1.z.string(),
    appCertificate: zod_1.z.string(),
    region: zod_1.z.string().optional(),
    encryptionMode: zod_1.z.enum(['aes-128-xts', 'aes-256-xts', 'none']).optional(),
    encryptionKey: zod_1.z.string().optional(),
});
exports.VoiceActivitySchema = zod_1.z.object({
    userId: zod_1.z.string().uuid(),
    callId: zod_1.z.string().uuid(),
    isSpeaking: zod_1.z.boolean(),
    volume: zod_1.z.number().min(0).max(1),
    timestamp: zod_1.z.string().datetime(),
});
exports.WakeWordEventSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid(),
    deviceId: zod_1.z.string().uuid(),
    confidence: zod_1.z.number().min(0).max(1),
    timestamp: zod_1.z.string().datetime(),
});
// ============================================================================
// Social Media Types
// ============================================================================
exports.SocialPlatformSchema = zod_1.z.enum([
    'twitter',
    'instagram',
    'linkedin',
    'facebook',
    'discord',
    'telegram',
    'whatsapp',
    'reddit',
    'youtube',
    'tiktok',
    'threads',
    'bluesky',
    'mastodon',
]);
exports.SocialAccountSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid(),
    platform: exports.SocialPlatformSchema,
    platformUserId: zod_1.z.string(),
    username: zod_1.z.string(),
    displayName: zod_1.z.string(),
    avatarUrl: zod_1.z.string().url().optional(),
    accessToken: zod_1.z.string(), // encrypted
    refreshToken: zod_1.z.string().optional(), // encrypted
    tokenExpiresAt: zod_1.z.string().datetime().optional(),
    scopes: zod_1.z.array(zod_1.z.string()),
    isActive: zod_1.z.boolean(),
    connectedAt: zod_1.z.string().datetime(),
    lastSyncedAt: zod_1.z.string().datetime().optional(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.SocialMessageSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    accountId: zod_1.z.string().uuid(),
    platform: exports.SocialPlatformSchema,
    platformMessageId: zod_1.z.string(),
    conversationId: zod_1.z.string(),
    direction: zod_1.z.enum(['inbound', 'outbound']),
    from: zod_1.z.object({
        id: zod_1.z.string(),
        username: zod_1.z.string(),
        displayName: zod_1.z.string(),
        avatarUrl: zod_1.z.string().url().optional(),
    }),
    to: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        username: zod_1.z.string(),
        displayName: zod_1.z.string(),
    })),
    content: zod_1.z.string(),
    media: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.enum(['image', 'video', 'audio', 'document']),
        url: zod_1.z.string().url(),
        thumbnailUrl: zod_1.z.string().url().optional(),
        mimeType: zod_1.z.string(),
        size: zod_1.z.number(),
    })).optional(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
    sentAt: zod_1.z.string().datetime(),
    receivedAt: zod_1.z.string().datetime().optional(),
    readAt: zod_1.z.string().datetime().optional(),
    isRead: zod_1.z.boolean(),
    isArchived: zod_1.z.boolean(),
    aiDraft: zod_1.z.string().optional(),
    aiDraftApproved: zod_1.z.boolean().optional(),
});
exports.SocialConversationSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    accountId: zod_1.z.string().uuid(),
    platform: exports.SocialPlatformSchema,
    platformConversationId: zod_1.z.string(),
    title: zod_1.z.string().optional(),
    participants: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        username: zod_1.z.string(),
        displayName: zod_1.z.string(),
        avatarUrl: zod_1.z.string().url().optional(),
    })),
    lastMessageAt: zod_1.z.string().datetime(),
    unreadCount: zod_1.z.number(),
    isPinned: zod_1.z.boolean(),
    isArchived: zod_1.z.boolean(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.SocialPostSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    accountId: zod_1.z.string().uuid(),
    platform: exports.SocialPlatformSchema,
    platformPostId: zod_1.z.string().optional(),
    content: zod_1.z.string(),
    media: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.enum(['image', 'video', 'carousel']),
        url: zod_1.z.string().url(),
        thumbnailUrl: zod_1.z.string().url().optional(),
        altText: zod_1.z.string().optional(),
    })).optional(),
    status: zod_1.z.enum(['draft', 'scheduled', 'publishing', 'published', 'failed']),
    scheduledAt: zod_1.z.string().datetime().optional(),
    publishedAt: zod_1.z.string().datetime().optional(),
    metrics: zod_1.z.object({
        likes: zod_1.z.number(),
        comments: zod_1.z.number(),
        shares: zod_1.z.number(),
        views: zod_1.z.number(),
        engagementRate: zod_1.z.number(),
    }).optional(),
    aiGenerated: zod_1.z.boolean(),
    aiPrompt: zod_1.z.string().optional(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.SocialNotificationSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    accountId: zod_1.z.string().uuid(),
    platform: exports.SocialPlatformSchema,
    type: zod_1.z.enum([
        'mention',
        'reply',
        'like',
        'follow',
        'dm',
        'comment',
        'repost',
        'quote',
        'live_start',
        'story_mention',
    ]),
    title: zod_1.z.string(),
    body: zod_1.z.string(),
    actionUrl: zod_1.z.string().url().optional(),
    priority: zod_1.z.enum(['low', 'normal', 'high', 'urgent']),
    isRead: zod_1.z.boolean(),
    createdAt: zod_1.z.string().datetime(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
});
// ============================================================================
// Memory/Context Types
// ============================================================================
exports.MemoryEntrySchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid(),
    type: zod_1.z.enum(['conversation', 'fact', 'preference', 'task', 'contact', 'event']),
    content: zod_1.z.string(),
    embedding: zod_1.z.array(zod_1.z.number()).optional(),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
    importance: zod_1.z.number().min(0).max(1),
    createdAt: zod_1.z.string().datetime(),
    updatedAt: zod_1.z.string().datetime(),
    expiresAt: zod_1.z.string().datetime().optional(),
});
exports.ConversationContextSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid(),
    sessionId: zod_1.z.string().uuid(),
    messages: zod_1.z.array(exports.LLMMessageSchema),
    activeSkills: zod_1.z.array(zod_1.z.string()),
    currentTask: zod_1.z.string().optional(),
    entities: zod_1.z.record(zod_1.z.unknown()),
    summary: zod_1.z.string().optional(),
    tokenCount: zod_1.z.number(),
    updatedAt: zod_1.z.string().datetime(),
});
// ============================================================================
// Skill/Plugin Types
// ============================================================================
exports.SkillSchema = zod_1.z.object({
    id: zod_1.z.string(),
    name: zod_1.z.string(),
    description: zod_1.z.string(),
    version: zod_1.z.string(),
    author: zod_1.z.string(),
    capabilities: zod_1.z.array(zod_1.z.string()),
    config: zod_1.z.record(zod_1.z.unknown()).optional(),
    enabled: zod_1.z.boolean(),
});
exports.SkillInvocationSchema = zod_1.z.object({
    skillId: zod_1.z.string(),
    action: zod_1.z.string(),
    parameters: zod_1.z.record(zod_1.z.unknown()),
    context: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.SkillResultSchema = zod_1.z.object({
    success: zod_1.z.boolean(),
    data: zod_1.z.unknown().optional(),
    error: zod_1.z.string().optional(),
    followUp: zod_1.z.array(zod_1.z.string()).optional(), // suggested follow-up actions
});
// ============================================================================
// API/Protocol Types
// ============================================================================
exports.APIErrorSchema = zod_1.z.object({
    code: zod_1.z.string(),
    message: zod_1.z.string(),
    details: zod_1.z.record(zod_1.z.unknown()).optional(),
    statusCode: zod_1.z.number(),
});
const PaginatedResponseSchema = (itemSchema) => zod_1.z.object({
    items: zod_1.z.array(itemSchema),
    total: zod_1.z.number(),
    page: zod_1.z.number(),
    pageSize: zod_1.z.number(),
    hasMore: zod_1.z.boolean(),
});
exports.PaginatedResponseSchema = PaginatedResponseSchema;
// ============================================================================
// WebSocket Protocol
// ============================================================================
exports.WSMessageTypeSchema = zod_1.z.enum([
    // Connection
    'connect',
    'disconnect',
    'auth',
    'auth_result',
    'ping',
    'pong',
    // LLM
    'llm_request',
    'llm_response',
    'llm_stream_start',
    'llm_stream_chunk',
    'llm_stream_end',
    'llm_error',
    // Voice
    'call_incoming',
    'call_outgoing',
    'call_accept',
    'call_reject',
    'call_end',
    'call_state_change',
    'call_voice_activity',
    'wake_word',
    // Social
    'social_message_new',
    'social_message_update',
    'social_conversation_new',
    'social_conversation_update',
    'social_notification',
    'social_post_update',
    'social_sync_progress',
    // Memory
    'memory_search',
    'memory_search_result',
    'memory_upsert',
    // Skills
    'skill_invoke',
    'skill_result',
    // System
    'device_register',
    'device_unregister',
    'user_presence',
    'notification',
    'error',
]);
exports.WSMessageSchema = zod_1.z.object({
    type: exports.WSMessageTypeSchema,
    id: zod_1.z.string().uuid(),
    timestamp: zod_1.z.string().datetime(),
    payload: zod_1.z.unknown(),
    correlationId: zod_1.z.string().uuid().optional(),
});
// Helper to create typed WS messages
function createWSMessage(type, payload, correlationId) {
    return {
        type,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        payload,
        correlationId,
    };
}
// ============================================================================
// Configuration Types
// ============================================================================
exports.ServerConfigSchema = zod_1.z.object({
    port: zod_1.z.number().default(3000),
    host: zod_1.z.string().default('0.0.0.0'),
    wsPort: zod_1.z.number().default(3001),
    database: zod_1.z.object({
        type: zod_1.z.enum(['sqlite', 'postgres']),
        url: zod_1.z.string(),
    }),
    redis: zod_1.z.object({
        url: zod_1.z.string().optional(),
    }).optional(),
    jwt: zod_1.z.object({
        secret: zod_1.z.string(),
        expiresIn: zod_1.z.string().default('7d'),
    }),
    encryption: zod_1.z.object({
        key: zod_1.z.string().length(32), // 32 chars for AES-256
    }),
    ollama: zod_1.z.object({
        host: zod_1.z.string().default('http://localhost:11434'),
        defaultModel: zod_1.z.string().default('llama3.1:8b'),
        timeout: zod_1.z.number().default(120000),
    }),
    agora: exports.AgoraConfigSchema,
    social: zod_1.z.object({
        twitter: zod_1.z.object({
            clientId: zod_1.z.string(),
            clientSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
        }).optional(),
        instagram: zod_1.z.object({
            appId: zod_1.z.string(),
            appSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
        }).optional(),
        linkedin: zod_1.z.object({
            clientId: zod_1.z.string(),
            clientSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
        }).optional(),
        facebook: zod_1.z.object({
            appId: zod_1.z.string(),
            appSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
        }).optional(),
        discord: zod_1.z.object({
            clientId: zod_1.z.string(),
            clientSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
            botToken: zod_1.z.string().optional(),
        }).optional(),
        telegram: zod_1.z.object({
            botToken: zod_1.z.string(),
            webhookUrl: zod_1.z.string().url().optional(),
        }).optional(),
        whatsapp: zod_1.z.object({
            phoneNumberId: zod_1.z.string(),
            accessToken: zod_1.z.string(),
            webhookVerifyToken: zod_1.z.string(),
        }).optional(),
        reddit: zod_1.z.object({
            clientId: zod_1.z.string(),
            clientSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
        }).optional(),
        youtube: zod_1.z.object({
            clientId: zod_1.z.string(),
            clientSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
            apiKey: zod_1.z.string().optional(),
        }).optional(),
        tiktok: zod_1.z.object({
            clientKey: zod_1.z.string(),
            clientSecret: zod_1.z.string(),
            redirectUri: zod_1.z.string().url(),
        }).optional(),
    }),
    logging: zod_1.z.object({
        level: zod_1.z.enum(['debug', 'info', 'warn', 'error']).default('info'),
        file: zod_1.z.string().optional(),
    }),
});
exports.ClientConfigSchema = zod_1.z.object({
    serverUrl: zod_1.z.string().url(),
    wsUrl: zod_1.z.string().url(),
    deviceId: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid(),
    pushToken: zod_1.z.string().optional(),
    capabilities: zod_1.z.array(zod_1.z.string()),
    autoReconnect: zod_1.z.boolean().default(true),
    reconnectInterval: zod_1.z.number().default(5000),
});
