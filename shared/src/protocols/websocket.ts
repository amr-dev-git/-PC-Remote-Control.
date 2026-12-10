import { z } from 'zod';
import {
  WSMessageTypeSchema,
  WSMessageSchema,
  WSMessage,
  createWSMessage,
  LLMRequestSchema,
  LLMResponseSchema,
  LLMStreamChunkSchema,
  CallSchema,
  CallStateSchema,
  CallDirectionSchema,
  VoiceActivitySchema,
  WakeWordEventSchema,
  SocialMessageSchema,
  SocialConversationSchema,
  SocialNotificationSchema,
  SocialPostSchema,
  SkillInvocationSchema,
  SkillResultSchema,
  MemoryEntrySchema,
  ConversationContextSchema,
  DeviceSchema,
  UserProfileSchema,
  APIErrorSchema,
} from '../types';

// ============================================================================
// Payload Schemas for Each Message Type
// ============================================================================

// Connection & Auth
export const ConnectPayloadSchema = z.object({
  deviceId: z.string().uuid(),
  userId: z.string().uuid(),
  platform: z.enum(['ios', 'android', 'web', 'windows', 'macos', 'linux']),
  version: z.string(),
  capabilities: z.array(z.string()),
  pushToken: z.string().optional(),
});

export const AuthPayloadSchema = z.object({
  token: z.string(), // JWT
  deviceId: z.string().uuid(),
});

export const AuthResultPayloadSchema = z.object({
  success: z.boolean(),
  user: UserProfileSchema.optional(),
  devices: z.array(DeviceSchema).optional(),
  error: z.string().optional(),
});

// LLM
export const LLMRequestPayloadSchema = LLMRequestSchema;

export const LLMResponsePayloadSchema = LLMResponseSchema;

export const LLMStreamStartPayloadSchema = z.object({
  requestId: z.string().uuid(),
  model: z.string(),
});

export const LLMStreamChunkPayloadSchema = LLMStreamChunkSchema.extend({
  requestId: z.string().uuid(),
});

export const LLMStreamEndPayloadSchema = z.object({
  requestId: z.string().uuid(),
  finishReason: z.enum(['stop', 'length', 'tool_calls', 'error']),
  usage: z.object({
    promptTokens: z.number(),
    completionTokens: z.number(),
    totalTokens: z.number(),
  }).optional(),
});

export const LLMErrorPayloadSchema = z.object({
  requestId: z.string().uuid(),
  error: APIErrorSchema,
});

// Voice/Calling
export const CallIncomingPayloadSchema = z.object({
  call: CallSchema,
  agoraToken: z.string(),
  channelName: z.string(),
});

export const CallOutgoingPayloadSchema = z.object({
  remoteUserId: z.string().uuid(),
  remoteUserName: z.string(),
  remoteAvatarUrl: z.string().url().optional(),
  isVideo: z.boolean().default(false),
});

export const CallAcceptPayloadSchema = z.object({
  callId: z.string().uuid(),
  agoraToken: z.string(),
  channelName: z.string(),
});

export const CallRejectPayloadSchema = z.object({
  callId: z.string().uuid(),
  reason: z.enum(['busy', 'declined', 'missed', 'offline']).optional(),
});

export const CallEndPayloadSchema = z.object({
  callId: z.string().uuid(),
});

export const CallStateChangePayloadSchema = z.object({
  callId: z.string().uuid(),
  state: CallStateSchema,
  metadata: z.record(z.unknown()).optional(),
});

export const CallVoiceActivityPayloadSchema = VoiceActivitySchema;

export const WakeWordPayloadSchema = WakeWordEventSchema;

// Social
export const SocialMessageNewPayloadSchema = SocialMessageSchema;

export const SocialMessageUpdatePayloadSchema = z.object({
  messageId: z.string().uuid(),
  updates: SocialMessageSchema.partial(),
});

export const SocialConversationNewPayloadSchema = SocialConversationSchema;

export const SocialConversationUpdatePayloadSchema = z.object({
  conversationId: z.string().uuid(),
  updates: SocialConversationSchema.partial(),
});

export const SocialNotificationPayloadSchema = SocialNotificationSchema;

export const SocialPostUpdatePayloadSchema = z.object({
  postId: z.string().uuid(),
  updates: SocialPostSchema.partial(),
});

export const SocialSyncProgressPayloadSchema = z.object({
  accountId: z.string().uuid(),
  platform: z.string(),
  progress: z.number().min(0).max(100),
  status: z.enum(['idle', 'syncing', 'completed', 'error']),
  error: z.string().optional(),
  stats: z.object({
    messages: z.number(),
    conversations: z.number(),
    notifications: z.number(),
  }).optional(),
});

// Memory
export const MemorySearchPayloadSchema = z.object({
  query: z.string(),
  userId: z.string().uuid(),
  types: z.array(z.enum(['conversation', 'fact', 'preference', 'task', 'contact', 'event'])).optional(),
  limit: z.number().default(10),
  threshold: z.number().min(0).max(1).default(0.7),
});

export const MemorySearchResultPayloadSchema = z.object({
  query: z.string(),
  results: z.array(MemoryEntrySchema.extend({
    score: z.number().min(0).max(1),
  })),
});

export const MemoryUpsertPayloadSchema = MemoryEntrySchema.omit({ id: true, createdAt: true, updatedAt: true }).extend({
  id: z.string().uuid().optional(),
});

// Skills
export const SkillInvokePayloadSchema = SkillInvocationSchema;

export const SkillResultPayloadSchema = SkillResultSchema.extend({
  invocationId: z.string().uuid(),
});

// System
export const DeviceRegisterPayloadSchema = DeviceSchema;

export const DeviceUnregisterPayloadSchema = z.object({
  deviceId: z.string().uuid(),
});

export const UserPresencePayloadSchema = z.object({
  userId: z.string().uuid(),
  status: z.enum(['online', 'away', 'busy', 'offline']),
  deviceId: z.string().uuid().optional(),
});

export const NotificationPayloadSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['info', 'success', 'warning', 'error', 'call', 'message', 'social']),
  title: z.string(),
  body: z.string(),
  actionUrl: z.string().url().optional(),
  actionLabel: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
  metadata: z.record(z.unknown()).optional(),
});

export const ErrorPayloadSchema = APIErrorSchema.extend({
  context: z.string().optional(),
});

// ============================================================================
// Typed Message Creators
// ============================================================================

// Connection
export const createConnectMessage = (payload: z.infer<typeof ConnectPayloadSchema>) =>
  createWSMessage('connect', payload);

export const createAuthMessage = (payload: z.infer<typeof AuthPayloadSchema>) =>
  createWSMessage('auth', payload);

export const createAuthResultMessage = (payload: z.infer<typeof AuthResultPayloadSchema>, correlationId?: string) =>
  createWSMessage('auth_result', payload, correlationId);

// LLM
export const createLLMRequestMessage = (payload: z.infer<typeof LLMRequestPayloadSchema>) =>
  createWSMessage('llm_request', payload);

export const createLLMResponseMessage = (payload: z.infer<typeof LLMResponsePayloadSchema>, correlationId?: string) =>
  createWSMessage('llm_response', payload, correlationId);

export const createLLMStreamStartMessage = (payload: z.infer<typeof LLMStreamStartPayloadSchema>) =>
  createWSMessage('llm_stream_start', payload);

export const createLLMStreamChunkMessage = (payload: z.infer<typeof LLMStreamChunkPayloadSchema>) =>
  createWSMessage('llm_stream_chunk', payload);

export const createLLMStreamEndMessage = (payload: z.infer<typeof LLMStreamEndPayloadSchema>) =>
  createWSMessage('llm_stream_end', payload);

export const createLLMErrorMessage = (payload: z.infer<typeof LLMErrorPayloadSchema>, correlationId?: string) =>
  createWSMessage('llm_error', payload, correlationId);

// Voice
export const createCallIncomingMessage = (payload: z.infer<typeof CallIncomingPayloadSchema>) =>
  createWSMessage('call_incoming', payload);

export const createCallOutgoingMessage = (payload: z.infer<typeof CallOutgoingPayloadSchema>) =>
  createWSMessage('call_outgoing', payload);

export const createCallAcceptMessage = (payload: z.infer<typeof CallAcceptPayloadSchema>) =>
  createWSMessage('call_accept', payload);

export const createCallRejectMessage = (payload: z.infer<typeof CallRejectPayloadSchema>) =>
  createWSMessage('call_reject', payload);

export const createCallEndMessage = (payload: z.infer<typeof CallEndPayloadSchema>) =>
  createWSMessage('call_end', payload);

export const createCallStateChangeMessage = (payload: z.infer<typeof CallStateChangePayloadSchema>) =>
  createWSMessage('call_state_change', payload);

export const createCallVoiceActivityMessage = (payload: z.infer<typeof CallVoiceActivityPayloadSchema>) =>
  createWSMessage('call_voice_activity', payload);

export const createWakeWordMessage = (payload: z.infer<typeof WakeWordPayloadSchema>) =>
  createWSMessage('wake_word', payload);

// Social
export const createSocialMessageNewMessage = (payload: z.infer<typeof SocialMessageNewPayloadSchema>) =>
  createWSMessage('social_message_new', payload);

export const createSocialMessageUpdateMessage = (payload: z.infer<typeof SocialMessageUpdatePayloadSchema>) =>
  createWSMessage('social_message_update', payload);

export const createSocialConversationNewMessage = (payload: z.infer<typeof SocialConversationNewPayloadSchema>) =>
  createWSMessage('social_conversation_new', payload);

export const createSocialConversationUpdateMessage = (payload: z.infer<typeof SocialConversationUpdatePayloadSchema>) =>
  createWSMessage('social_conversation_update', payload);

export const createSocialNotificationMessage = (payload: z.infer<typeof SocialNotificationPayloadSchema>) =>
  createWSMessage('social_notification', payload);

export const createSocialPostUpdateMessage = (payload: z.infer<typeof SocialPostUpdatePayloadSchema>) =>
  createWSMessage('social_post_update', payload);

export const createSocialSyncProgressMessage = (payload: z.infer<typeof SocialSyncProgressPayloadSchema>) =>
  createWSMessage('social_sync_progress', payload);

// Memory
export const createMemorySearchMessage = (payload: z.infer<typeof MemorySearchPayloadSchema>) =>
  createWSMessage('memory_search', payload);

export const createMemorySearchResultMessage = (payload: z.infer<typeof MemorySearchResultPayloadSchema>, correlationId?: string) =>
  createWSMessage('memory_search_result', payload, correlationId);

export const createMemoryUpsertMessage = (payload: z.infer<typeof MemoryUpsertPayloadSchema>) =>
  createWSMessage('memory_upsert', payload);

// Skills
export const createSkillInvokeMessage = (payload: z.infer<typeof SkillInvokePayloadSchema>) =>
  createWSMessage('skill_invoke', payload);

export const createSkillResultMessage = (payload: z.infer<typeof SkillResultPayloadSchema>, correlationId?: string) =>
  createWSMessage('skill_result', payload, correlationId);

// System
export const createDeviceRegisterMessage = (payload: z.infer<typeof DeviceRegisterPayloadSchema>) =>
  createWSMessage('device_register', payload);

export const createDeviceUnregisterMessage = (payload: z.infer<typeof DeviceUnregisterPayloadSchema>) =>
  createWSMessage('device_unregister', payload);

export const createUserPresenceMessage = (payload: z.infer<typeof UserPresencePayloadSchema>) =>
  createWSMessage('user_presence', payload);

export const createNotificationMessage = (payload: z.infer<typeof NotificationPayloadSchema>) =>
  createWSMessage('notification', payload);

export const createErrorMessage = (payload: z.infer<typeof ErrorPayloadSchema>, correlationId?: string) =>
  createWSMessage('error', payload, correlationId);

// ============================================================================
// Message Type Guards
// ============================================================================

export function isWSMessage(obj: unknown): obj is WSMessage {
  return WSMessageSchema.safeParse(obj).success;
}

export function getMessageType(message: WSMessage): z.infer<typeof WSMessageTypeSchema> {
  return message.type;
}

// ============================================================================
// Payload Validators
// ============================================================================

export const PayloadValidators: Record<z.infer<typeof WSMessageTypeSchema>, z.ZodSchema> = {
  connect: ConnectPayloadSchema,
  disconnect: z.undefined(),
  auth: AuthPayloadSchema,
  auth_result: AuthResultPayloadSchema,
  ping: z.undefined(),
  pong: z.undefined(),

  llm_request: LLMRequestPayloadSchema,
  llm_response: LLMResponsePayloadSchema,
  llm_stream_start: LLMStreamStartPayloadSchema,
  llm_stream_chunk: LLMStreamChunkPayloadSchema,
  llm_stream_end: LLMStreamEndPayloadSchema,
  llm_error: LLMErrorPayloadSchema,

  call_incoming: CallIncomingPayloadSchema,
  call_outgoing: CallOutgoingPayloadSchema,
  call_accept: CallAcceptPayloadSchema,
  call_reject: CallRejectPayloadSchema,
  call_end: CallEndPayloadSchema,
  call_state_change: CallStateChangePayloadSchema,
  call_voice_activity: CallVoiceActivityPayloadSchema,
  wake_word: WakeWordPayloadSchema,

  social_message_new: SocialMessageNewPayloadSchema,
  social_message_update: SocialMessageUpdatePayloadSchema,
  social_conversation_new: SocialConversationNewPayloadSchema,
  social_conversation_update: SocialConversationUpdatePayloadSchema,
  social_notification: SocialNotificationPayloadSchema,
  social_post_update: SocialPostUpdatePayloadSchema,
  social_sync_progress: SocialSyncProgressPayloadSchema,

  memory_search: MemorySearchPayloadSchema,
  memory_search_result: MemorySearchResultPayloadSchema,
  memory_upsert: MemoryUpsertPayloadSchema,

  skill_invoke: SkillInvokePayloadSchema,
  skill_result: SkillResultPayloadSchema,

  device_register: DeviceRegisterPayloadSchema,
  device_unregister: DeviceUnregisterPayloadSchema,
  user_presence: UserPresencePayloadSchema,
  notification: NotificationPayloadSchema,
  error: ErrorPayloadSchema,
};

export function validatePayload(type: z.infer<typeof WSMessageTypeSchema>, payload: unknown) {
  const validator = PayloadValidators[type];
  if (!validator) {
    return { success: false, error: `Unknown message type: ${type}` };
  }
  return validator.safeParse(payload);
}

// ============================================================================
// Constants
// ============================================================================

export const WS_PROTOCOL_VERSION = '1.0';
export const WS_HEARTBEAT_INTERVAL = 30000; // 30 seconds
export const WS_RECONNECT_MAX_ATTEMPTS = 10;
export const WS_RECONNECT_BASE_DELAY = 1000; // 1 second
export const WS_MAX_MESSAGE_SIZE = 1024 * 1024; // 1MB

// Re-export types from shared types
export type { WSMessage, WSMessageType } from '../types';