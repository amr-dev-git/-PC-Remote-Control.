import { SocialPlatform, SocialAccount, SocialMessage, SocialConversation, SocialPost, SocialNotification } from '@andrion/shared/types';
import { PlatformMedia, PlatformPost, SyncResult } from './base';
export declare class SocialOrchestrator {
    private syncIntervals;
    private isSyncing;
    connectAccount(userId: string, platform: SocialPlatform, authCode: string, redirectUri: string): Promise<SocialAccount>;
    disconnectAccount(accountId: string): Promise<void>;
    getUserAccounts(userId: string): Promise<SocialAccount[]>;
    getAccount(accountId: string): Promise<SocialAccount | null>;
    private initialSync;
    syncAccount(accountId: string): Promise<SyncResult>;
    syncAllAccounts(userId: string): Promise<Record<string, SyncResult>>;
    private startPeriodicSync;
    private stopPeriodicSync;
    getUnifiedMessages(userId: string, options?: {
        limit?: number;
        offset?: number;
        unreadOnly?: boolean;
        platforms?: SocialPlatform[];
        conversationId?: string;
    }): Promise<{
        messages: SocialMessage[];
        total: number;
    }>;
    getUnifiedConversations(userId: string, options?: {
        limit?: number;
        offset?: number;
        platforms?: SocialPlatform[];
        includeArchived?: boolean;
    }): Promise<{
        conversations: SocialConversation[];
        total: number;
    }>;
    sendMessage(accountId: string, conversationId: string, content: string, media?: PlatformMedia[]): Promise<SocialMessage>;
    createPost(accountId: string, post: PlatformPost): Promise<SocialPost>;
    schedulePost(accountId: string, post: PlatformPost, scheduledAt: Date): Promise<SocialPost>;
    getPosts(accountId: string, options?: {
        status?: SocialPost['status'];
        limit?: number;
        offset?: number;
    }): Promise<{
        posts: SocialPost[];
        total: number;
    }>;
    getNotifications(userId: string, options?: {
        limit?: number;
        offset?: number;
        unreadOnly?: boolean;
        platforms?: SocialPlatform[];
    }): Promise<{
        notifications: SocialNotification[];
        total: number;
    }>;
    markNotificationRead(notificationId: string): Promise<void>;
    markAllNotificationsRead(userId: string): Promise<number>;
    searchMessages(userId: string, query: string, options?: {
        limit?: number;
        platforms?: SocialPlatform[];
    }): Promise<SocialMessage[]>;
    getSupportedPlatforms(): SocialPlatformConfig[];
    isPlatformConnected(userId: string, platform: SocialPlatform): Promise<boolean>;
    shutdown(): void;
}
interface SocialPlatformConfig {
    platform: SocialPlatform;
    name: string;
    requiresAuth: boolean;
    supportsDM: boolean;
    supportsPosts: boolean;
    supportsStories: boolean;
    supportsMedia: boolean;
    maxMediaCount: number;
    rateLimits: {
        requestsPerWindow: number;
        windowMs: number;
    };
}
export declare function getSocialOrchestrator(): SocialOrchestrator;
export declare function initializeSocialOrchestrator(): SocialOrchestrator;
export {};
//# sourceMappingURL=orchestrator.d.ts.map