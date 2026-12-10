import { prisma } from '../core/database';
import { logger } from '../core/logger';
import { getOllamaService } from '../llm/ollama';
import { getMemoryService } from '../memory/memory';
import { getSocialOrchestrator } from '../social/orchestrator';
import { getAgoraService } from '../voice/agora';
import {
  Skill,
  SkillInvocation,
  SkillResult,
  SkillSchema,
  SkillInvocationSchema,
  SkillResultSchema,
} from '@andrion/shared/types';

const moduleLogger = logger.child({ module: 'skills' });

// Skill context passed to each skill
export interface SkillContext {
  userId: string;
  sessionId: string;
  userProfile: any;
  deviceId?: string;
  parameters: Record<string, unknown>;
  conversationHistory: any[];
  memoryService: any;
  socialOrchestrator: any;
  agoraService: any;
  ollamaService: any;
}

// Base skill class
export abstract class BaseSkill {
  abstract readonly id: string;
  abstract readonly name: string;
  abstract readonly description: string;
  abstract readonly version: string;
  abstract readonly author: string;
  abstract readonly capabilities: string[];

  // Optional configuration schema
  configSchema?: Record<string, unknown>;

  // Initialize skill (called on load)
  async initialize(context: SkillContext): Promise<void> {}

  // Execute skill action
  abstract execute(action: string, context: SkillContext): Promise<SkillResult>;

  // Get available actions
  getActions(): string[] {
    return this.capabilities;
  }

  // Validate parameters for an action
  validateParameters(action: string, parameters: Record<string, unknown>): boolean {
    return true; // Override for validation
  }
}

// Built-in skills
export class CalendarSkill extends BaseSkill {
  readonly id = 'calendar';
  readonly name = 'Calendar';
  readonly description = 'Manage calendar events, reminders, and scheduling';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['create_event', 'list_events', 'delete_event', 'find_free_time', 'set_reminder'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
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

export class EmailSkill extends BaseSkill {
  readonly id = 'email';
  readonly name = 'Email';
  readonly description = 'Send, read, and manage emails';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['send_email', 'read_emails', 'search_emails', 'draft_reply', 'archive_email'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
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
        const ollama = getOllamaService();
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

export class SmartHomeSkill extends BaseSkill {
  readonly id = 'smart_home';
  readonly name = 'Smart Home';
  readonly description = 'Control smart home devices (lights, thermostats, locks, etc.)';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['turn_on', 'turn_off', 'set_brightness', 'set_temperature', 'lock', 'unlock', 'get_status', 'create_scene'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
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

export class WeatherSkill extends BaseSkill {
  readonly id = 'weather';
  readonly name = 'Weather';
  readonly description = 'Get weather forecasts and alerts';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['current_weather', 'forecast', 'alerts', 'air_quality'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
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

export class WebSearchSkill extends BaseSkill {
  readonly id = 'web_search';
  readonly name = 'Web Search';
  readonly description = 'Search the web for information';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['search', 'summarize_page', 'extract_info'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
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

export class SocialMediaSkill extends BaseSkill {
  readonly id = 'social_media';
  readonly name = 'Social Media';
  readonly description = 'Manage social media accounts, post content, and engage with audience';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['post_content', 'schedule_post', 'reply_to_message', 'get_notifications', 'analytics', 'draft_post'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
    const social = getSocialOrchestrator();

    switch (action) {
      case 'draft_post': {
        const { platform, topic, tone, length, includeHashtags } = context.parameters;
        const ollama = getOllamaService();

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

export class VoiceCallSkill extends BaseSkill {
  readonly id = 'voice_calls';
  readonly name = 'Voice Calls';
  readonly description = 'Make and manage voice/video calls';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['call_user', 'answer_call', 'end_call', 'toggle_mute', 'toggle_video', 'call_history'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
    const agora = getAgoraService();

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

export class MemorySkill extends BaseSkill {
  readonly id = 'memory';
  readonly name = 'Memory';
  readonly description = 'Manage personal memories, facts, and preferences';
  readonly version = '1.0.0';
  readonly author = 'Andrion';
  readonly capabilities = ['remember', 'recall', 'forget', 'list_memories', 'search_memories'];

  async execute(action: string, context: SkillContext): Promise<SkillResult> {
    const memory = getMemoryService();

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

// Skill registry
const skills: Map<string, BaseSkill> = new Map();
const skillInstances: Map<string, BaseSkill> = new Map();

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

export function registerSkill(skill: BaseSkill): void {
  skills.set(skill.id, skill);
  moduleLogger.info({ skillId: skill.id, name: skill.name }, 'Skill registered');
}

export function getSkill(id: string): BaseSkill | undefined {
  return skills.get(id);
}

export function getAllSkills(): BaseSkill[] {
  return Array.from(skills.values());
}

export function getSkillDefinitions(): Skill[] {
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
export async function initializeUserSkills(userId: string, sessionId: string, userProfile: any, deviceId?: string): Promise<Map<string, BaseSkill>> {
  const userSkills = await prisma.userSkill.findMany({
    where: { userId, enabled: true },
    include: { skill: true },
  });

  const instances = new Map<string, BaseSkill>();
  const context: SkillContext = {
    userId,
    sessionId,
    userProfile,
    deviceId,
    parameters: {},
    conversationHistory: [],
    memoryService: getMemoryService(),
    socialOrchestrator: getSocialOrchestrator(),
    agoraService: getAgoraService(),
    ollamaService: getOllamaService(),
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
export async function executeSkill(
  skillId: string,
  action: string,
  context: SkillContext
): Promise<SkillResult> {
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
    return SkillResultSchema.parse(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    moduleLogger.error({ skillId, action, error: message }, 'Skill execution failed');
    return { success: false, error: message };
  }
}

// Get available skills for LLM function calling
export function getSkillFunctions(): any[] {
  return Array.from(skills.values()).flatMap(skill =>
    skill.capabilities.map(action => ({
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
    }))
  );
}