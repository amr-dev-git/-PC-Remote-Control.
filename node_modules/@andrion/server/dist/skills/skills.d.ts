import { Skill, SkillResult } from '@andrion/shared/types';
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
export declare abstract class BaseSkill {
    abstract readonly id: string;
    abstract readonly name: string;
    abstract readonly description: string;
    abstract readonly version: string;
    abstract readonly author: string;
    abstract readonly capabilities: string[];
    configSchema?: Record<string, unknown>;
    initialize(context: SkillContext): Promise<void>;
    abstract execute(action: string, context: SkillContext): Promise<SkillResult>;
    getActions(): string[];
    validateParameters(action: string, parameters: Record<string, unknown>): boolean;
}
export declare class CalendarSkill extends BaseSkill {
    readonly id = "calendar";
    readonly name = "Calendar";
    readonly description = "Manage calendar events, reminders, and scheduling";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare class EmailSkill extends BaseSkill {
    readonly id = "email";
    readonly name = "Email";
    readonly description = "Send, read, and manage emails";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare class SmartHomeSkill extends BaseSkill {
    readonly id = "smart_home";
    readonly name = "Smart Home";
    readonly description = "Control smart home devices (lights, thermostats, locks, etc.)";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare class WeatherSkill extends BaseSkill {
    readonly id = "weather";
    readonly name = "Weather";
    readonly description = "Get weather forecasts and alerts";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare class WebSearchSkill extends BaseSkill {
    readonly id = "web_search";
    readonly name = "Web Search";
    readonly description = "Search the web for information";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare class SocialMediaSkill extends BaseSkill {
    readonly id = "social_media";
    readonly name = "Social Media";
    readonly description = "Manage social media accounts, post content, and engage with audience";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare class VoiceCallSkill extends BaseSkill {
    readonly id = "voice_calls";
    readonly name = "Voice Calls";
    readonly description = "Make and manage voice/video calls";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare class MemorySkill extends BaseSkill {
    readonly id = "memory";
    readonly name = "Memory";
    readonly description = "Manage personal memories, facts, and preferences";
    readonly version = "1.0.0";
    readonly author = "Andrion";
    readonly capabilities: string[];
    execute(action: string, context: SkillContext): Promise<SkillResult>;
}
export declare function registerSkill(skill: BaseSkill): void;
export declare function getSkill(id: string): BaseSkill | undefined;
export declare function getAllSkills(): BaseSkill[];
export declare function getSkillDefinitions(): Skill[];
export declare function initializeUserSkills(userId: string, sessionId: string, userProfile: any, deviceId?: string): Promise<Map<string, BaseSkill>>;
export declare function executeSkill(skillId: string, action: string, context: SkillContext): Promise<SkillResult>;
export declare function getSkillFunctions(): any[];
//# sourceMappingURL=skills.d.ts.map