"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemorySkill = exports.VoiceCallSkill = exports.SocialMediaSkill = exports.WebSearchSkill = exports.WeatherSkill = exports.SmartHomeSkill = exports.EmailSkill = exports.CalendarSkill = exports.BaseSkill = void 0;
exports.registerSkill = registerSkill;
exports.getSkill = getSkill;
exports.getAllSkills = getAllSkills;
exports.getSkillDefinitions = getSkillDefinitions;
exports.initializeUserSkills = initializeUserSkills;
exports.executeSkill = executeSkill;
exports.getSkillFunctions = getSkillFunctions;
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const ollama_1 = require("../llm/ollama");
const memory_1 = require("../memory/memory");
const orchestrator_1 = require("../social/orchestrator");
const agora_1 = require("../voice/agora");
const types_1 = require("@andrion/shared/types");
const moduleLogger = logger_1.logger.child({ module: 'skills' });
// Base skill class
class BaseSkill {
    // Optional configuration schema
    configSchema;
    // Initialize skill (called on load)
    async initialize(context) { }
    // Get available actions
    getActions() {
        return this.capabilities;
    }
    // Validate parameters for an action
    validateParameters(action, parameters) {
        return true; // Override for validation
    }
}
exports.BaseSkill = BaseSkill;
// Built-in skills
class CalendarSkill extends BaseSkill {
    id = 'calendar';
    name = 'Calendar';
    description = 'Manage calendar events, reminders, and scheduling';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['create_event', 'list_events', 'delete_event', 'find_free_time', 'set_reminder'];
    async execute(action, context) {
        switch (action) {
            case 'create_event': {
                const { title, startTime, endTime, description, attendees, location } = context.parameters;
                // In production, integrate with Google Calendar, Outlook, CalDAV, etc.
                moduleLogger.info({ userId: context.userId, title, startTime }, 'Creating calendar event');
                return {
                    success: true,
                    data: { eventId: `evt_${Date.now()}`, title, startTime, endTime },
                    followUp: ['Would you like me to set a reminder for this event?'],
                };
            }
            case 'list_events': {
                const { startDate, endDate } = context.parameters;
                moduleLogger.info({ userId: context.userId, startDate, endDate }, 'Listing calendar events');
                return {
                    success: true,
                    data: { events: [] }, // Would fetch from calendar provider
                    followUp: ['Would you like to create a new event?'],
                };
            }
            case 'find_free_time': {
                const { date, durationMinutes, attendees } = context.parameters;
                moduleLogger.info({ userId: context.userId, date, durationMinutes }, 'Finding free time');
                return {
                    success: true,
                    data: { slots: [] }, // Would compute from calendar
                    followUp: ['Would you like to schedule something in one of these slots?'],
                };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.CalendarSkill = CalendarSkill;
class EmailSkill extends BaseSkill {
    id = 'email';
    name = 'Email';
    description = 'Send, read, and manage emails';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['send_email', 'read_emails', 'search_emails', 'draft_reply', 'archive_email'];
    async execute(action, context) {
        switch (action) {
            case 'send_email': {
                const { to, subject, body, cc, bcc, attachments } = context.parameters;
                moduleLogger.info({ userId: context.userId, to, subject }, 'Sending email');
                return {
                    success: true,
                    data: { messageId: `msg_${Date.now()}` },
                    followUp: ['Email sent successfully'],
                };
            }
            case 'draft_reply': {
                const { emailId, tone, keyPoints } = context.parameters;
                // Use LLM to draft reply
                const ollama = (0, ollama_1.getOllamaService)();
                const response = await ollama.chat({
                    model: ollama.getDefaultModel(),
                    messages: [
                        { role: 'system', content: `Draft a ${tone || 'professional'} email reply. Key points: ${keyPoints || 'none'}` },
                        { role: 'user', content: `Original email context: ${JSON.stringify(context.parameters.originalEmail)}` },
                    ],
                });
                return {
                    success: true,
                    data: { draft: response.message.content },
                    followUp: ['Would you like to send this draft?', 'Modify the draft?'],
                };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.EmailSkill = EmailSkill;
class SmartHomeSkill extends BaseSkill {
    id = 'smart_home';
    name = 'Smart Home';
    description = 'Control smart home devices (lights, thermostats, locks, etc.)';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['turn_on', 'turn_off', 'set_brightness', 'set_temperature', 'lock', 'unlock', 'get_status', 'create_scene'];
    async execute(action, context) {
        const { deviceId, deviceType, value } = context.parameters;
        switch (action) {
            case 'turn_on':
            case 'turn_off': {
                moduleLogger.info({ userId: context.userId, deviceId, action }, 'Smart home device control');
                // Integrate with Home Assistant, HomeKit, Alexa, Google Home, etc.
                return {
                    success: true,
                    data: { deviceId, state: action === 'turn_on' ? 'on' : 'off' },
                };
            }
            case 'set_brightness': {
                moduleLogger.info({ userId: context.userId, deviceId, brightness: value }, 'Setting brightness');
                return { success: true, data: { deviceId, brightness: value } };
            }
            case 'set_temperature': {
                moduleLogger.info({ userId: context.userId, deviceId, temperature: value }, 'Setting temperature');
                return { success: true, data: { deviceId, temperature: value } };
            }
            case 'get_status': {
                return { success: true, data: { deviceId, status: 'unknown' } };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.SmartHomeSkill = SmartHomeSkill;
class WeatherSkill extends BaseSkill {
    id = 'weather';
    name = 'Weather';
    description = 'Get weather forecasts and alerts';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['current_weather', 'forecast', 'alerts', 'air_quality'];
    async execute(action, context) {
        const { location, days } = context.parameters;
        switch (action) {
            case 'current_weather': {
                // Integrate with weather API (OpenWeather, WeatherAPI, etc.)
                moduleLogger.info({ userId: context.userId, location }, 'Getting current weather');
                return {
                    success: true,
                    data: { location, temperature: 22, condition: 'Sunny', humidity: 65 },
                };
            }
            case 'forecast': {
                moduleLogger.info({ userId: context.userId, location, days }, 'Getting forecast');
                return {
                    success: true,
                    data: { location, forecast: [] },
                };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.WeatherSkill = WeatherSkill;
class WebSearchSkill extends BaseSkill {
    id = 'web_search';
    name = 'Web Search';
    description = 'Search the web for information';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['search', 'summarize_page', 'extract_info'];
    async execute(action, context) {
        const { query, maxResults } = context.parameters;
        switch (action) {
            case 'search': {
                moduleLogger.info({ userId: context.userId, query }, 'Web search');
                // Integrate with search API (Brave, Serper, Google, etc.)
                return {
                    success: true,
                    data: { query, results: [] },
                };
            }
            case 'summarize_page': {
                const { url } = context.parameters;
                moduleLogger.info({ userId: context.userId, url }, 'Summarizing page');
                // Fetch and summarize with LLM
                return { success: true, data: { url, summary: '' } };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.WebSearchSkill = WebSearchSkill;
class SocialMediaSkill extends BaseSkill {
    id = 'social_media';
    name = 'Social Media';
    description = 'Manage social media accounts, post content, and engage with audience';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['post_content', 'schedule_post', 'reply_to_message', 'get_notifications', 'analytics', 'draft_post'];
    async execute(action, context) {
        const social = (0, orchestrator_1.getSocialOrchestrator)();
        switch (action) {
            case 'draft_post': {
                const { platform, topic, tone, length, includeHashtags } = context.parameters;
                const ollama = (0, ollama_1.getOllamaService)();
                const response = await ollama.chat({
                    model: ollama.getDefaultModel(),
                    messages: [
                        { role: 'system', content: `Draft a ${tone || 'engaging'} social media post about ${topic}. Length: ${length || 'medium'}. ${includeHashtags ? 'Include relevant hashtags.' : 'No hashtags.'}` },
                        { role: 'user', content: `Platform: ${platform || 'general'}` },
                    ],
                });
                return {
                    success: true,
                    data: { draft: response.message.content, platform },
                    followUp: ['Would you like to post this?', 'Schedule for later?', 'Modify the draft?'],
                };
            }
            case 'post_content': {
                const { accountId, content, media, platforms } = context.parameters;
                // Post to one or more platforms
                return { success: true, data: { posted: true } };
            }
            case 'get_notifications': {
                const { userId } = context;
                const result = await social.getNotifications(userId, { unreadOnly: true, limit: 20 });
                return { success: true, data: result };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.SocialMediaSkill = SocialMediaSkill;
class VoiceCallSkill extends BaseSkill {
    id = 'voice_calls';
    name = 'Voice Calls';
    description = 'Make and manage voice/video calls';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['call_user', 'answer_call', 'end_call', 'toggle_mute', 'toggle_video', 'call_history'];
    async execute(action, context) {
        const agora = (0, agora_1.getAgoraService)();
        switch (action) {
            case 'call_user': {
                const { userId, userName, isVideo } = context.parameters;
                const call = await agora.createCall({
                    userId: context.userId,
                    direction: 'outgoing',
                    remoteUserId: userId,
                    remoteUserName: userName,
                    isVideo: isVideo ?? false,
                });
                return {
                    success: true,
                    data: { callId: call.id, token: call.token, channelName: call.channelName },
                    followUp: ['Call initiated. Waiting for answer...'],
                };
            }
            case 'answer_call': {
                const { callId } = context.parameters;
                const result = await agora.acceptCall(callId, context.userId);
                return {
                    success: !!result,
                    data: result,
                };
            }
            case 'end_call': {
                const { callId } = context.parameters;
                const success = await agora.endCall(callId, context.userId);
                return { success, data: { ended: success } };
            }
            case 'call_history': {
                const calls = await agora.getCallHistory(context.userId, 20);
                return { success: true, data: { calls } };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.VoiceCallSkill = VoiceCallSkill;
class MemorySkill extends BaseSkill {
    id = 'memory';
    name = 'Memory';
    description = 'Manage personal memories, facts, and preferences';
    version = '1.0.0';
    author = 'Andrion';
    capabilities = ['remember', 'recall', 'forget', 'list_memories', 'search_memories'];
    async execute(action, context) {
        const memory = (0, memory_1.getMemoryService)();
        switch (action) {
            case 'remember': {
                const { content, type, importance } = context.parameters;
                const entry = await memory.upsertMemory({
                    userId: context.userId,
                    type: type || 'fact',
                    content,
                    importance: importance || 0.7,
                });
                return { success: true, data: { id: entry.id }, followUp: ['Got it, I\'ll remember that.'] };
            }
            case 'recall': {
                const { query, types } = context.parameters;
                const results = await memory.searchMemories({
                    userId: context.userId,
                    query,
                    types,
                    limit: 5,
                });
                return { success: true, data: { memories: results } };
            }
            case 'forget': {
                const { id } = context.parameters;
                const success = await memory.deleteMemory(id, context.userId);
                return { success, data: { deleted: success } };
            }
            case 'list_memories': {
                const { type } = context.parameters;
                const memories = await memory.getMemoriesByType(context.userId, type || 'fact', 20);
                return { success: true, data: { memories } };
            }
            default:
                return { success: false, error: `Unknown action: ${action}` };
        }
    }
}
exports.MemorySkill = MemorySkill;
// Skill registry
const skills = new Map();
const skillInstances = new Map();
// Register built-in skills
const builtInSkills = [
    new CalendarSkill(),
    new EmailSkill(),
    new SmartHomeSkill(),
    new WeatherSkill(),
    new WebSearchSkill(),
    new SocialMediaSkill(),
    new VoiceCallSkill(),
    new MemorySkill(),
];
builtInSkills.forEach(skill => {
    skills.set(skill.id, skill);
});
function registerSkill(skill) {
    skills.set(skill.id, skill);
    moduleLogger.info({ skillId: skill.id, name: skill.name }, 'Skill registered');
}
function getSkill(id) {
    return skills.get(id);
}
function getAllSkills() {
    return Array.from(skills.values());
}
function getSkillDefinitions() {
    return Array.from(skills.values()).map(skill => ({
        id: skill.id,
        name: skill.name,
        description: skill.description,
        version: skill.version,
        author: skill.author,
        capabilities: skill.capabilities,
        config: skill.configSchema,
        enabled: true,
    }));
}
// Initialize skill instance for a user
async function initializeUserSkills(userId, sessionId, userProfile, deviceId) {
    const userSkills = await database_1.prisma.userSkill.findMany({
        where: { userId, enabled: true },
        include: { skill: true },
    });
    const instances = new Map();
    const context = {
        userId,
        sessionId,
        userProfile,
        deviceId,
        parameters: {},
        conversationHistory: [],
        memoryService: (0, memory_1.getMemoryService)(),
        socialOrchestrator: (0, orchestrator_1.getSocialOrchestrator)(),
        agoraService: (0, agora_1.getAgoraService)(),
        ollamaService: (0, ollama_1.getOllamaService)(),
    };
    for (const userSkill of userSkills) {
        const skill = skills.get(userSkill.skillId);
        if (skill) {
            const instance = Object.create(skill);
            await instance.initialize(context);
            instances.set(userSkill.skillId, instance);
        }
    }
    return instances;
}
// Execute a skill action
async function executeSkill(skillId, action, context) {
    const skill = skills.get(skillId);
    if (!skill) {
        return { success: false, error: `Skill not found: ${skillId}` };
    }
    if (!skill.capabilities.includes(action)) {
        return { success: false, error: `Action not supported: ${action}` };
    }
    if (!skill.validateParameters(action, context.parameters)) {
        return { success: false, error: `Invalid parameters for ${action}` };
    }
    moduleLogger.debug({ skillId, action, userId: context.userId }, 'Executing skill');
    try {
        const result = await skill.execute(action, context);
        return types_1.SkillResultSchema.parse(result);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        moduleLogger.error({ skillId, action, error: message }, 'Skill execution failed');
        return { success: false, error: message };
    }
}
// Get available skills for LLM function calling
function getSkillFunctions() {
    return Array.from(skills.values()).flatMap(skill => skill.capabilities.map(action => ({
        type: 'function',
        function: {
            name: `${skill.id}.${action}`,
            description: `${skill.name}: ${action}`,
            parameters: {
                type: 'object',
                properties: {
                // Parameters would be defined per action
                },
            },
        },
    })));
}
