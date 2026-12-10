"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCallVoiceActivityMessage = exports.createCallStateChangeMessage = exports.createCallEndMessage = exports.createCallRejectMessage = exports.createCallAcceptMessage = exports.createCallOutgoingMessage = exports.createCallIncomingMessage = exports.createLLMErrorMessage = exports.createLLMStreamEndMessage = exports.createLLMStreamChunkMessage = exports.createLLMStreamStartMessage = exports.createLLMResponseMessage = exports.createLLMRequestMessage = exports.createAuthResultMessage = exports.createAuthMessage = exports.createConnectMessage = exports.ErrorPayloadSchema = exports.NotificationPayloadSchema = exports.UserPresencePayloadSchema = exports.DeviceUnregisterPayloadSchema = exports.DeviceRegisterPayloadSchema = exports.SkillResultPayloadSchema = exports.SkillInvokePayloadSchema = exports.MemoryUpsertPayloadSchema = exports.MemorySearchResultPayloadSchema = exports.MemorySearchPayloadSchema = exports.SocialSyncProgressPayloadSchema = exports.SocialPostUpdatePayloadSchema = exports.SocialNotificationPayloadSchema = exports.SocialConversationUpdatePayloadSchema = exports.SocialConversationNewPayloadSchema = exports.SocialMessageUpdatePayloadSchema = exports.SocialMessageNewPayloadSchema = exports.WakeWordPayloadSchema = exports.CallVoiceActivityPayloadSchema = exports.CallStateChangePayloadSchema = exports.CallEndPayloadSchema = exports.CallRejectPayloadSchema = exports.CallAcceptPayloadSchema = exports.CallOutgoingPayloadSchema = exports.CallIncomingPayloadSchema = exports.LLMErrorPayloadSchema = exports.LLMStreamEndPayloadSchema = exports.LLMStreamChunkPayloadSchema = exports.LLMStreamStartPayloadSchema = exports.LLMResponsePayloadSchema = exports.LLMRequestPayloadSchema = exports.AuthResultPayloadSchema = exports.AuthPayloadSchema = exports.ConnectPayloadSchema = void 0;
exports.WS_MAX_MESSAGE_SIZE = exports.WS_RECONNECT_BASE_DELAY = exports.WS_RECONNECT_MAX_ATTEMPTS = exports.WS_HEARTBEAT_INTERVAL = exports.WS_PROTOCOL_VERSION = exports.PayloadValidators = exports.createErrorMessage = exports.createNotificationMessage = exports.createUserPresenceMessage = exports.createDeviceUnregisterMessage = exports.createDeviceRegisterMessage = exports.createSkillResultMessage = exports.createSkillInvokeMessage = exports.createMemoryUpsertMessage = exports.createMemorySearchResultMessage = exports.createMemorySearchMessage = exports.createSocialSyncProgressMessage = exports.createSocialPostUpdateMessage = exports.createSocialNotificationMessage = exports.createSocialConversationUpdateMessage = exports.createSocialConversationNewMessage = exports.createSocialMessageUpdateMessage = exports.createSocialMessageNewMessage = exports.createWakeWordMessage = void 0;
exports.isWSMessage = isWSMessage;
exports.getMessageType = getMessageType;
exports.validatePayload = validatePayload;
const zod_1 = require("zod");
const types_1 = require("../types");
// ============================================================================
// Payload Schemas for Each Message Type
// ============================================================================
// Connection & Auth
exports.ConnectPayloadSchema = zod_1.z.object({
    deviceId: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid(),
    platform: zod_1.z.enum(['ios', 'android', 'web', 'windows', 'macos', 'linux']),
    version: zod_1.z.string(),
    capabilities: zod_1.z.array(zod_1.z.string()),
    pushToken: zod_1.z.string().optional(),
});
exports.AuthPayloadSchema = zod_1.z.object({
    token: zod_1.z.string(), // JWT
    deviceId: zod_1.z.string().uuid(),
});
exports.AuthResultPayloadSchema = zod_1.z.object({
    success: zod_1.z.boolean(),
    user: types_1.UserProfileSchema.optional(),
    devices: zod_1.z.array(types_1.DeviceSchema).optional(),
    error: zod_1.z.string().optional(),
});
// LLM
exports.LLMRequestPayloadSchema = types_1.LLMRequestSchema;
exports.LLMResponsePayloadSchema = types_1.LLMResponseSchema;
exports.LLMStreamStartPayloadSchema = zod_1.z.object({
    requestId: zod_1.z.string().uuid(),
    model: zod_1.z.string(),
});
exports.LLMStreamChunkPayloadSchema = types_1.LLMStreamChunkSchema.extend({
    requestId: zod_1.z.string().uuid(),
});
exports.LLMStreamEndPayloadSchema = zod_1.z.object({
    requestId: zod_1.z.string().uuid(),
    finishReason: zod_1.z.enum(['stop', 'length', 'tool_calls', 'error']),
    usage: zod_1.z.object({
        promptTokens: zod_1.z.number(),
        completionTokens: zod_1.z.number(),
        totalTokens: zod_1.z.number(),
    }).optional(),
});
exports.LLMErrorPayloadSchema = zod_1.z.object({
    requestId: zod_1.z.string().uuid(),
    error: types_1.APIErrorSchema,
});
// Voice/Calling
exports.CallIncomingPayloadSchema = zod_1.z.object({
    call: types_1.CallSchema,
    agoraToken: zod_1.z.string(),
    channelName: zod_1.z.string(),
});
exports.CallOutgoingPayloadSchema = zod_1.z.object({
    remoteUserId: zod_1.z.string().uuid(),
    remoteUserName: zod_1.z.string(),
    remoteAvatarUrl: zod_1.z.string().url().optional(),
    isVideo: zod_1.z.boolean().default(false),
});
exports.CallAcceptPayloadSchema = zod_1.z.object({
    callId: zod_1.z.string().uuid(),
    agoraToken: zod_1.z.string(),
    channelName: zod_1.z.string(),
});
exports.CallRejectPayloadSchema = zod_1.z.object({
    callId: zod_1.z.string().uuid(),
    reason: zod_1.z.enum(['busy', 'declined', 'missed', 'offline']).optional(),
});
exports.CallEndPayloadSchema = zod_1.z.object({
    callId: zod_1.z.string().uuid(),
});
exports.CallStateChangePayloadSchema = zod_1.z.object({
    callId: zod_1.z.string().uuid(),
    state: types_1.CallStateSchema,
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.CallVoiceActivityPayloadSchema = types_1.VoiceActivitySchema;
exports.WakeWordPayloadSchema = types_1.WakeWordEventSchema;
// Social
exports.SocialMessageNewPayloadSchema = types_1.SocialMessageSchema;
exports.SocialMessageUpdatePayloadSchema = zod_1.z.object({
    messageId: zod_1.z.string().uuid(),
    updates: types_1.SocialMessageSchema.partial(),
});
exports.SocialConversationNewPayloadSchema = types_1.SocialConversationSchema;
exports.SocialConversationUpdatePayloadSchema = zod_1.z.object({
    conversationId: zod_1.z.string().uuid(),
    updates: types_1.SocialConversationSchema.partial(),
});
exports.SocialNotificationPayloadSchema = types_1.SocialNotificationSchema;
exports.SocialPostUpdatePayloadSchema = zod_1.z.object({
    postId: zod_1.z.string().uuid(),
    updates: types_1.SocialPostSchema.partial(),
});
exports.SocialSyncProgressPayloadSchema = zod_1.z.object({
    accountId: zod_1.z.string().uuid(),
    platform: zod_1.z.string(),
    progress: zod_1.z.number().min(0).max(100),
    status: zod_1.z.enum(['idle', 'syncing', 'completed', 'error']),
    error: zod_1.z.string().optional(),
    stats: zod_1.z.object({
        messages: zod_1.z.number(),
        conversations: zod_1.z.number(),
        notifications: zod_1.z.number(),
    }).optional(),
});
// Memory
exports.MemorySearchPayloadSchema = zod_1.z.object({
    query: zod_1.z.string(),
    userId: zod_1.z.string().uuid(),
    types: zod_1.z.array(zod_1.z.enum(['conversation', 'fact', 'preference', 'task', 'contact', 'event'])).optional(),
    limit: zod_1.z.number().default(10),
    threshold: zod_1.z.number().min(0).max(1).default(0.7),
});
exports.MemorySearchResultPayloadSchema = zod_1.z.object({
    query: zod_1.z.string(),
    results: zod_1.z.array(types_1.MemoryEntrySchema.extend({
        score: zod_1.z.number().min(0).max(1),
    })),
});
exports.MemoryUpsertPayloadSchema = types_1.MemoryEntrySchema.omit({ id: true, createdAt: true, updatedAt: true }).extend({
    id: zod_1.z.string().uuid().optional(),
});
// Skills
exports.SkillInvokePayloadSchema = types_1.SkillInvocationSchema;
exports.SkillResultPayloadSchema = types_1.SkillResultSchema.extend({
    invocationId: zod_1.z.string().uuid(),
});
// System
exports.DeviceRegisterPayloadSchema = types_1.DeviceSchema;
exports.DeviceUnregisterPayloadSchema = zod_1.z.object({
    deviceId: zod_1.z.string().uuid(),
});
exports.UserPresencePayloadSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid(),
    status: zod_1.z.enum(['online', 'away', 'busy', 'offline']),
    deviceId: zod_1.z.string().uuid().optional(),
});
exports.NotificationPayloadSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    type: zod_1.z.enum(['info', 'success', 'warning', 'error', 'call', 'message', 'social']),
    title: zod_1.z.string(),
    body: zod_1.z.string(),
    actionUrl: zod_1.z.string().url().optional(),
    actionLabel: zod_1.z.string().optional(),
    priority: zod_1.z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
    metadata: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.ErrorPayloadSchema = types_1.APIErrorSchema.extend({
    context: zod_1.z.string().optional(),
});
// ============================================================================
// Typed Message Creators
// ============================================================================
// Connection
const createConnectMessage = (payload) => (0, types_1.createWSMessage)('connect', payload);
exports.createConnectMessage = createConnectMessage;
const createAuthMessage = (payload) => (0, types_1.createWSMessage)('auth', payload);
exports.createAuthMessage = createAuthMessage;
const createAuthResultMessage = (payload, correlationId) => (0, types_1.createWSMessage)('auth_result', payload, correlationId);
exports.createAuthResultMessage = createAuthResultMessage;
// LLM
const createLLMRequestMessage = (payload) => (0, types_1.createWSMessage)('llm_request', payload);
exports.createLLMRequestMessage = createLLMRequestMessage;
const createLLMResponseMessage = (payload, correlationId) => (0, types_1.createWSMessage)('llm_response', payload, correlationId);
exports.createLLMResponseMessage = createLLMResponseMessage;
const createLLMStreamStartMessage = (payload) => (0, types_1.createWSMessage)('llm_stream_start', payload);
exports.createLLMStreamStartMessage = createLLMStreamStartMessage;
const createLLMStreamChunkMessage = (payload) => (0, types_1.createWSMessage)('llm_stream_chunk', payload);
exports.createLLMStreamChunkMessage = createLLMStreamChunkMessage;
const createLLMStreamEndMessage = (payload) => (0, types_1.createWSMessage)('llm_stream_end', payload);
exports.createLLMStreamEndMessage = createLLMStreamEndMessage;
const createLLMErrorMessage = (payload, correlationId) => (0, types_1.createWSMessage)('llm_error', payload, correlationId);
exports.createLLMErrorMessage = createLLMErrorMessage;
// Voice
const createCallIncomingMessage = (payload) => (0, types_1.createWSMessage)('call_incoming', payload);
exports.createCallIncomingMessage = createCallIncomingMessage;
const createCallOutgoingMessage = (payload) => (0, types_1.createWSMessage)('call_outgoing', payload);
exports.createCallOutgoingMessage = createCallOutgoingMessage;
const createCallAcceptMessage = (payload) => (0, types_1.createWSMessage)('call_accept', payload);
exports.createCallAcceptMessage = createCallAcceptMessage;
const createCallRejectMessage = (payload) => (0, types_1.createWSMessage)('call_reject', payload);
exports.createCallRejectMessage = createCallRejectMessage;
const createCallEndMessage = (payload) => (0, types_1.createWSMessage)('call_end', payload);
exports.createCallEndMessage = createCallEndMessage;
const createCallStateChangeMessage = (payload) => (0, types_1.createWSMessage)('call_state_change', payload);
exports.createCallStateChangeMessage = createCallStateChangeMessage;
const createCallVoiceActivityMessage = (payload) => (0, types_1.createWSMessage)('call_voice_activity', payload);
exports.createCallVoiceActivityMessage = createCallVoiceActivityMessage;
const createWakeWordMessage = (payload) => (0, types_1.createWSMessage)('wake_word', payload);
exports.createWakeWordMessage = createWakeWordMessage;
// Social
const createSocialMessageNewMessage = (payload) => (0, types_1.createWSMessage)('social_message_new', payload);
exports.createSocialMessageNewMessage = createSocialMessageNewMessage;
const createSocialMessageUpdateMessage = (payload) => (0, types_1.createWSMessage)('social_message_update', payload);
exports.createSocialMessageUpdateMessage = createSocialMessageUpdateMessage;
const createSocialConversationNewMessage = (payload) => (0, types_1.createWSMessage)('social_conversation_new', payload);
exports.createSocialConversationNewMessage = createSocialConversationNewMessage;
const createSocialConversationUpdateMessage = (payload) => (0, types_1.createWSMessage)('social_conversation_update', payload);
exports.createSocialConversationUpdateMessage = createSocialConversationUpdateMessage;
const createSocialNotificationMessage = (payload) => (0, types_1.createWSMessage)('social_notification', payload);
exports.createSocialNotificationMessage = createSocialNotificationMessage;
const createSocialPostUpdateMessage = (payload) => (0, types_1.createWSMessage)('social_post_update', payload);
exports.createSocialPostUpdateMessage = createSocialPostUpdateMessage;
const createSocialSyncProgressMessage = (payload) => (0, types_1.createWSMessage)('social_sync_progress', payload);
exports.createSocialSyncProgressMessage = createSocialSyncProgressMessage;
// Memory
const createMemorySearchMessage = (payload) => (0, types_1.createWSMessage)('memory_search', payload);
exports.createMemorySearchMessage = createMemorySearchMessage;
const createMemorySearchResultMessage = (payload, correlationId) => (0, types_1.createWSMessage)('memory_search_result', payload, correlationId);
exports.createMemorySearchResultMessage = createMemorySearchResultMessage;
const createMemoryUpsertMessage = (payload) => (0, types_1.createWSMessage)('memory_upsert', payload);
exports.createMemoryUpsertMessage = createMemoryUpsertMessage;
// Skills
const createSkillInvokeMessage = (payload) => (0, types_1.createWSMessage)('skill_invoke', payload);
exports.createSkillInvokeMessage = createSkillInvokeMessage;
const createSkillResultMessage = (payload, correlationId) => (0, types_1.createWSMessage)('skill_result', payload, correlationId);
exports.createSkillResultMessage = createSkillResultMessage;
// System
const createDeviceRegisterMessage = (payload) => (0, types_1.createWSMessage)('device_register', payload);
exports.createDeviceRegisterMessage = createDeviceRegisterMessage;
const createDeviceUnregisterMessage = (payload) => (0, types_1.createWSMessage)('device_unregister', payload);
exports.createDeviceUnregisterMessage = createDeviceUnregisterMessage;
const createUserPresenceMessage = (payload) => (0, types_1.createWSMessage)('user_presence', payload);
exports.createUserPresenceMessage = createUserPresenceMessage;
const createNotificationMessage = (payload) => (0, types_1.createWSMessage)('notification', payload);
exports.createNotificationMessage = createNotificationMessage;
const createErrorMessage = (payload, correlationId) => (0, types_1.createWSMessage)('error', payload, correlationId);
exports.createErrorMessage = createErrorMessage;
// ============================================================================
// Message Type Guards
// ============================================================================
function isWSMessage(obj) {
    return types_1.WSMessageSchema.safeParse(obj).success;
}
function getMessageType(message) {
    return message.type;
}
// ============================================================================
// Payload Validators
// ============================================================================
exports.PayloadValidators = {
    connect: exports.ConnectPayloadSchema,
    disconnect: zod_1.z.undefined(),
    auth: exports.AuthPayloadSchema,
    auth_result: exports.AuthResultPayloadSchema,
    ping: zod_1.z.undefined(),
    pong: zod_1.z.undefined(),
    llm_request: exports.LLMRequestPayloadSchema,
    llm_response: exports.LLMResponsePayloadSchema,
    llm_stream_start: exports.LLMStreamStartPayloadSchema,
    llm_stream_chunk: exports.LLMStreamChunkPayloadSchema,
    llm_stream_end: exports.LLMStreamEndPayloadSchema,
    llm_error: exports.LLMErrorPayloadSchema,
    call_incoming: exports.CallIncomingPayloadSchema,
    call_outgoing: exports.CallOutgoingPayloadSchema,
    call_accept: exports.CallAcceptPayloadSchema,
    call_reject: exports.CallRejectPayloadSchema,
    call_end: exports.CallEndPayloadSchema,
    call_state_change: exports.CallStateChangePayloadSchema,
    call_voice_activity: exports.CallVoiceActivityPayloadSchema,
    wake_word: exports.WakeWordPayloadSchema,
    social_message_new: exports.SocialMessageNewPayloadSchema,
    social_message_update: exports.SocialMessageUpdatePayloadSchema,
    social_conversation_new: exports.SocialConversationNewPayloadSchema,
    social_conversation_update: exports.SocialConversationUpdatePayloadSchema,
    social_notification: exports.SocialNotificationPayloadSchema,
    social_post_update: exports.SocialPostUpdatePayloadSchema,
    social_sync_progress: exports.SocialSyncProgressPayloadSchema,
    memory_search: exports.MemorySearchPayloadSchema,
    memory_search_result: exports.MemorySearchResultPayloadSchema,
    memory_upsert: exports.MemoryUpsertPayloadSchema,
    skill_invoke: exports.SkillInvokePayloadSchema,
    skill_result: exports.SkillResultPayloadSchema,
    device_register: exports.DeviceRegisterPayloadSchema,
    device_unregister: exports.DeviceUnregisterPayloadSchema,
    user_presence: exports.UserPresencePayloadSchema,
    notification: exports.NotificationPayloadSchema,
    error: exports.ErrorPayloadSchema,
};
function validatePayload(type, payload) {
    const validator = exports.PayloadValidators[type];
    if (!validator) {
        return { success: false, error: `Unknown message type: ${type}` };
    }
    return validator.safeParse(payload);
}
// ============================================================================
// Constants
// ============================================================================
exports.WS_PROTOCOL_VERSION = '1.0';
exports.WS_HEARTBEAT_INTERVAL = 30000; // 30 seconds
exports.WS_RECONNECT_MAX_ATTEMPTS = 10;
exports.WS_RECONNECT_BASE_DELAY = 1000; // 1 second
exports.WS_MAX_MESSAGE_SIZE = 1024 * 1024; // 1MB
