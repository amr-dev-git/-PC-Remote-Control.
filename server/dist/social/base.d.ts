import { SocialPlatform, SocialAccount, SocialMessage, SocialConversation, SocialPost, SocialNotification } from '@andrion/shared/types';
export interface SocialPlatformConfig {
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
export interface AuthTokens {
    accessToken: string;
    refreshToken?: string;
    expiresAt?: Date;
}
export interface PlatformUser {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    metadata?: Record<string, unknown>;
}
export interface PlatformMessage {
    id: string;
    conversationId: string;
    from: PlatformUser;
    to: PlatformUser[];
    content: string;
    media?: PlatformMedia[];
    sentAt: Date;
    metadata?: Record<string, unknown>;
}
export interface PlatformConversation {
    id: string;
    title?: string;
    participants: PlatformUser[];
    lastMessageAt: Date;
    metadata?: Record<string, unknown>;
}
export interface PlatformMedia {
    type: 'image' | 'video' | 'audio' | 'document';
    url: string;
    thumbnailUrl?: string;
    mimeType: string;
    size: number;
    altText?: string;
}
export interface PlatformPost {
    id?: string;
    content: string;
    media?: PlatformMedia[];
    scheduledAt?: Date;
    metadata?: Record<string, unknown>;
}
export interface PlatformNotification {
    id: string;
    type: string;
    title: string;
    body: string;
    actionUrl?: string;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    createdAt: Date;
    metadata?: Record<string, unknown>;
}
export interface SyncResult {
    messages: number;
    conversations: number;
    notifications: number;
    errors: string[];
}
export declare abstract class BaseSocialPlatform {
    protected config: SocialPlatformConfig;
    protected account: SocialAccount | null;
    constructor(config: SocialPlatformConfig);
    setAccount(account: SocialAccount): void;
    getAccount(): SocialAccount | null;
    protected getAccessToken(): string;
    protected getRefreshToken(): string | undefined;
    protected updateTokens(tokens: AuthTokens): Promise<void>;
    abstract authenticate(authCode: string, redirectUri: string): Promise<AuthTokens>;
    abstract refreshAccessToken(): Promise<AuthTokens>;
    abstract getCurrentUser(): Promise<PlatformUser>;
    abstract syncMessages(since?: Date): Promise<SyncResult>;
    abstract syncConversations(): Promise<SyncResult>;
    abstract syncNotifications(since?: Date): Promise<SyncResult>;
    abstract sendMessage(conversationId: string, content: string, media?: PlatformMedia[]): Promise<PlatformMessage>;
    abstract createPost(post: PlatformPost): Promise<PlatformPost>;
    abstract deletePost(postId: string): Promise<boolean>;
    abstract markMessageRead(messageId: string): Promise<void>;
    abstract getConversationMessages(conversationId: string, limit?: number, before?: Date): Promise<PlatformMessage[]>;
    abstract searchMessages(query: string, limit?: number): Promise<PlatformMessage[]>;
    protected saveMessage(message: PlatformMessage, conversation: PlatformConversation): Promise<SocialMessage>;
    protected saveConversation(conversation: PlatformConversation): Promise<SocialConversation>;
    protected saveNotification(notification: PlatformNotification): Promise<SocialNotification>;
    protected savePost(post: PlatformPost): Promise<SocialPost>;
    protected withRateLimit<T>(fn: () => Promise<T>): Promise<T>;
    protected handleError(error: unknown, operation: string): never;
}
export declare function registerPlatform(platform: BaseSocialPlatform): void;
export declare function getPlatform(platform: SocialPlatform): BaseSocialPlatform | undefined;
export declare function getAllPlatforms(): BaseSocialPlatform[];
export declare function getEnabledPlatforms(accounts: SocialAccount[]): BaseSocialPlatform[];
//# sourceMappingURL=base.d.ts.map