import { z } from 'zod';

// ============================================================================
// Core Types
// ============================================================================

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  avatarUrl: z.string().url().optional(),
  preferences: z.record(z.unknown()),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

export const DeviceSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string(),
  platform: z.enum(['ios', 'android', 'web', 'windows', 'macos', 'linux']),
  pushToken: z.string().optional(),
  lastActiveAt: z.string().datetime(),
  capabilities: z.array(z.string()),
});

export type Device = z.infer<typeof DeviceSchema>;

// ============================================================================
// LLM Types
// ============================================================================

export const LLMModelSchema = z.object({
  id: z.string(),
  name: z.string(),
  size: z.string(), // e.g., "8B", "70B"
  quantization: z.string(), // e.g., "q4_K_M", "fp16"
  capabilities: z.array(z.enum(['chat', 'completion', 'tools', 'vision', 'embedding'])),
  contextWindow: z.number(),
  loaded: z.boolean(),
});

export type LLMModel = z.infer<typeof LLMModelSchema>;

export const LLMMessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant', 'tool']),
  content: z.string(),
  toolCalls: z.array(z.object({
    id: z.string(),
    type: z.literal('function'),
    function: z.object({
      name: z.string(),
      arguments: z.string(),
    }),
  })).optional(),
  toolCallId: z.string().optional(),
  timestamp: z.string().datetime(),
});

export type LLMMessage = z.infer<typeof LLMMessageSchema>;

export const LLMRequestSchema = z.object({
  model: z.string(),
  messages: z.array(LLMMessageSchema),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().optional(),
  stream: z.boolean().optional(),
  tools: z.array(z.object({
    type: z.literal('function'),
    function: z.object({
      name: z.string(),
      description: z.string(),
      parameters: z.record(z.unknown()),
    }),
  })).optional(),
  toolChoice: z.union([z.literal('auto'), z.literal('none'), z.object({
    type: z.literal('function'),
    function: z.object({ name: z.string() }),
  })]).optional(),
});

export type LLMRequest = z.infer<typeof LLMRequestSchema>;

export const LLMResponseSchema = z.object({
  id: z.string(),
  model: z.string(),
  choices: z.array(z.object({
    index: z.number(),
    message: LLMMessageSchema,
    finishReason: z.enum(['stop', 'length', 'tool_calls', 'error']),
  })),
  usage: z.object({
    promptTokens: z.number(),
    completionTokens: z.number(),
    totalTokens: z.number(),
  }).optional(),
});

export type LLMResponse = z.infer<typeof LLMResponseSchema>;

export const LLMStreamChunkSchema = z.object({
  id: z.string(),
  model: z.string(),
  choices: z.array(z.object({
    index: z.number(),
    delta: z.object({
      role: z.enum(['assistant']).optional(),
      content: z.string().optional(),
      toolCalls: z.array(z.object({
        index: z.number(),
        id: z.string(),
        type: z.literal('function'),
        function: z.object({
          name: z.string().optional(),
          arguments: z.string().optional(),
        }),
      })).optional(),
    }),
    finishReason: z.enum(['stop', 'length', 'tool_calls', 'error']).nullable(),
  })),
});

export type LLMStreamChunk = z.infer<typeof LLMStreamChunkSchema>;

// ============================================================================
// Voice/Calling Types (Agora RTC)
// ============================================================================

export const CallStateSchema = z.enum([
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

export type CallState = z.infer<typeof CallStateSchema>;

export const CallDirectionSchema = z.enum(['incoming', 'outgoing']);
export type CallDirection = z.infer<typeof CallDirectionSchema>;

export const CallSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  direction: CallDirectionSchema,
  state: CallStateSchema,
  remoteUserId: z.string().optional(),
  remoteUserName: z.string().optional(),
  remoteAvatarUrl: z.string().url().optional(),
  channelName: z.string(),
  token: z.string(),
  startedAt: z.string().datetime(),
  connectedAt: z.string().datetime().optional(),
  endedAt: z.string().datetime().optional(),
  duration: z.number().optional(), // seconds
  recordingUrl: z.string().url().optional(),
  transcript: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type Call = z.infer<typeof CallSchema>;

export const AgoraConfigSchema = z.object({
  appId: z.string(),
  appCertificate: z.string(),
  region: z.string().optional(),
  encryptionMode: z.enum(['aes-128-xts', 'aes-256-xts', 'none']).optional(),
  encryptionKey: z.string().optional(),
});

export type AgoraConfig = z.infer<typeof AgoraConfigSchema>;

export const VoiceActivitySchema = z.object({
  userId: z.string().uuid(),
  callId: z.string().uuid(),
  isSpeaking: z.boolean(),
  volume: z.number().min(0).max(1),
  timestamp: z.string().datetime(),
});

export type VoiceActivity = z.infer<typeof VoiceActivitySchema>;

export const WakeWordEventSchema = z.object({
  userId: z.string().uuid(),
  deviceId: z.string().uuid(),
  confidence: z.number().min(0).max(1),
  timestamp: z.string().datetime(),
});

export type WakeWordEvent = z.infer<typeof WakeWordEventSchema>;

// ============================================================================
// Social Media Types
// ============================================================================

export const SocialPlatformSchema = z.enum([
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

export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;

export const SocialAccountSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  platform: SocialPlatformSchema,
  platformUserId: z.string(),
  username: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().url().optional(),
  accessToken: z.string(), // encrypted
  refreshToken: z.string().optional(), // encrypted
  tokenExpiresAt: z.string().datetime().optional(),
  scopes: z.array(z.string()),
  isActive: z.boolean(),
  connectedAt: z.string().datetime(),
  lastSyncedAt: z.string().datetime().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type SocialAccount = z.infer<typeof SocialAccountSchema>;

export const SocialMessageSchema = z.object({
  id: z.string().uuid(),
  accountId: z.string().uuid(),
  platform: SocialPlatformSchema,
  platformMessageId: z.string(),
  conversationId: z.string(),
  direction: z.enum(['inbound', 'outbound']),
  from: z.object({
    id: z.string(),
    username: z.string(),
    displayName: z.string(),
    avatarUrl: z.string().url().optional(),
  }),
  to: z.array(z.object({
    id: z.string(),
    username: z.string(),
    displayName: z.string(),
  })),
  content: z.string(),
  media: z.array(z.object({
    type: z.enum(['image', 'video', 'audio', 'document']),
    url: z.string().url(),
    thumbnailUrl: z.string().url().optional(),
    mimeType: z.string(),
    size: z.number(),
  })).optional(),
  metadata: z.record(z.unknown()).optional(),
  sentAt: z.string().datetime(),
  receivedAt: z.string().datetime().optional(),
  readAt: z.string().datetime().optional(),
  isRead: z.boolean(),
  isArchived: z.boolean(),
  aiDraft: z.string().optional(),
  aiDraftApproved: z.boolean().optional(),
});

export type SocialMessage = z.infer<typeof SocialMessageSchema>;

export const SocialConversationSchema = z.object({
  id: z.string().uuid(),
  accountId: z.string().uuid(),
  platform: SocialPlatformSchema,
  platformConversationId: z.string(),
  title: z.string().optional(),
  participants: z.array(z.object({
    id: z.string(),
    username: z.string(),
    displayName: z.string(),
    avatarUrl: z.string().url().optional(),
  })),
  lastMessageAt: z.string().datetime(),
  unreadCount: z.number(),
  isPinned: z.boolean(),
  isArchived: z.boolean(),
  metadata: z.record(z.unknown()).optional(),
});

export type SocialConversation = z.infer<typeof SocialConversationSchema>;

export const SocialPostSchema = z.object({
  id: z.string().uuid(),
  accountId: z.string().uuid(),
  platform: SocialPlatformSchema,
  platformPostId: z.string().optional(),
  content: z.string(),
  media: z.array(z.object({
    type: z.enum(['image', 'video', 'carousel']),
    url: z.string().url(),
    thumbnailUrl: z.string().url().optional(),
    altText: z.string().optional(),
  })).optional(),
  status: z.enum(['draft', 'scheduled', 'publishing', 'published', 'failed']),
  scheduledAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
  metrics: z.object({
    likes: z.number(),
    comments: z.number(),
    shares: z.number(),
    views: z.number(),
    engagementRate: z.number(),
  }).optional(),
  aiGenerated: z.boolean(),
  aiPrompt: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type SocialPost = z.infer<typeof SocialPostSchema>;

export const SocialNotificationSchema = z.object({
  id: z.string().uuid(),
  accountId: z.string().uuid(),
  platform: SocialPlatformSchema,
  type: z.enum([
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
  title: z.string(),
  body: z.string(),
  actionUrl: z.string().url().optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  isRead: z.boolean(),
  createdAt: z.string().datetime(),
  metadata: z.record(z.unknown()).optional(),
});

export type SocialNotification = z.infer<typeof SocialNotificationSchema>;

// ============================================================================
// Memory/Context Types
// ============================================================================

export const MemoryEntrySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  type: z.enum(['conversation', 'fact', 'preference', 'task', 'contact', 'event']),
  content: z.string(),
  embedding: z.array(z.number()).optional(),
  metadata: z.record(z.unknown()).optional(),
  importance: z.number().min(0).max(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  expiresAt: z.string().datetime().optional(),
});

export type MemoryEntry = z.infer<typeof MemoryEntrySchema>;

export const ConversationContextSchema = z.object({
  userId: z.string().uuid(),
  sessionId: z.string().uuid(),
  messages: z.array(LLMMessageSchema),
  activeSkills: z.array(z.string()),
  currentTask: z.string().optional(),
  entities: z.record(z.unknown()),
  summary: z.string().optional(),
  tokenCount: z.number(),
  updatedAt: z.string().datetime(),
});

export type ConversationContext = z.infer<typeof ConversationContextSchema>;

// ============================================================================
// Skill/Plugin Types
// ============================================================================

export const SkillSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  version: z.string(),
  author: z.string(),
  capabilities: z.array(z.string()),
  config: z.record(z.unknown()).optional(),
  enabled: z.boolean(),
});

export type Skill = z.infer<typeof SkillSchema>;

export const SkillInvocationSchema = z.object({
  skillId: z.string(),
  action: z.string(),
  parameters: z.record(z.unknown()),
  context: z.record(z.unknown()).optional(),
});

export type SkillInvocation = z.infer<typeof SkillInvocationSchema>;

export const SkillResultSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z.string().optional(),
  followUp: z.array(z.string()).optional(), // suggested follow-up actions
});

export type SkillResult = z.infer<typeof SkillResultSchema>;

// ============================================================================
// API/Protocol Types
// ============================================================================

export const APIErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.unknown()).optional(),
  statusCode: z.number(),
});

export type APIError = z.infer<typeof APIErrorSchema>;

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    total: z.number(),
    page: z.number(),
    pageSize: z.number(),
    hasMore: z.boolean(),
  });

// ============================================================================
// WebSocket Protocol
// ============================================================================

export const WSMessageTypeSchema = z.enum([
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

export type WSMessageType = z.infer<typeof WSMessageTypeSchema>;

export const WSMessageSchema = z.object({
  type: WSMessageTypeSchema,
  id: z.string().uuid(),
  timestamp: z.string().datetime(),
  payload: z.unknown(),
  correlationId: z.string().uuid().optional(),
});

export type WSMessage = z.infer<typeof WSMessageSchema>;

// Helper to create typed WS messages
export function createWSMessage<T>(
  type: WSMessageType,
  payload: T,
  correlationId?: string
): WSMessage {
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

export const ServerConfigSchema = z.object({
  port: z.number().default(3000),
  host: z.string().default('0.0.0.0'),
  wsPort: z.number().default(3001),
  database: z.object({
    type: z.enum(['sqlite', 'postgres']),
    url: z.string(),
  }),
  redis: z.object({
    url: z.string().optional(),
  }).optional(),
  jwt: z.object({
    secret: z.string(),
    expiresIn: z.string().default('7d'),
  }),
  encryption: z.object({
    key: z.string().length(32), // 32 chars for AES-256
  }),
  ollama: z.object({
    host: z.string().default('http://localhost:11434'),
    defaultModel: z.string().default('llama3.1:8b'),
    timeout: z.number().default(120000),
  }),
  agora: AgoraConfigSchema,
  social: z.object({
    twitter: z.object({
      clientId: z.string(),
      clientSecret: z.string(),
      redirectUri: z.string().url(),
    }).optional(),
    instagram: z.object({
      appId: z.string(),
      appSecret: z.string(),
      redirectUri: z.string().url(),
    }).optional(),
    linkedin: z.object({
      clientId: z.string(),
      clientSecret: z.string(),
      redirectUri: z.string().url(),
    }).optional(),
    facebook: z.object({
      appId: z.string(),
      appSecret: z.string(),
      redirectUri: z.string().url(),
    }).optional(),
    discord: z.object({
      clientId: z.string(),
      clientSecret: z.string(),
      redirectUri: z.string().url(),
      botToken: z.string().optional(),
    }).optional(),
    telegram: z.object({
      botToken: z.string(),
      webhookUrl: z.string().url().optional(),
    }).optional(),
    whatsapp: z.object({
      phoneNumberId: z.string(),
      accessToken: z.string(),
      webhookVerifyToken: z.string(),
    }).optional(),
    reddit: z.object({
      clientId: z.string(),
      clientSecret: z.string(),
      redirectUri: z.string().url(),
    }).optional(),
    youtube: z.object({
      clientId: z.string(),
      clientSecret: z.string(),
      redirectUri: z.string().url(),
      apiKey: z.string().optional(),
    }).optional(),
    tiktok: z.object({
      clientKey: z.string(),
      clientSecret: z.string(),
      redirectUri: z.string().url(),
    }).optional(),
  }),
  logging: z.object({
    level: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    file: z.string().optional(),
  }),
});

export type ServerConfig = z.infer<typeof ServerConfigSchema>;

export const ClientConfigSchema = z.object({
  serverUrl: z.string().url(),
  wsUrl: z.string().url(),
  deviceId: z.string().uuid(),
  userId: z.string().uuid(),
  pushToken: z.string().optional(),
  capabilities: z.array(z.string()),
  autoReconnect: z.boolean().default(true),
  reconnectInterval: z.number().default(5000),
});

export type ClientConfig = z.infer<typeof ClientConfigSchema>;