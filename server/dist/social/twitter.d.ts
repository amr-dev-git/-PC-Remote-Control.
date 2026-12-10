import { BaseSocialPlatform, AuthTokens, PlatformUser, PlatformMessage, PlatformMedia, PlatformPost, SyncResult } from './base';
export declare class TwitterPlatform extends BaseSocialPlatform {
    private client;
    private userClient;
    constructor();
    authenticate(authCode: string, redirectUri: string): Promise<AuthTokens>;
    refreshAccessToken(): Promise<AuthTokens>;
    getCurrentUser(): Promise<PlatformUser>;
    syncMessages(since?: Date): Promise<SyncResult>;
    syncConversations(): Promise<SyncResult>;
    syncNotifications(since?: Date): Promise<SyncResult>;
    sendMessage(conversationId: string, content: string, media?: PlatformMedia[]): Promise<PlatformMessage>;
    createPost(post: PlatformPost): Promise<PlatformPost>;
    deletePost(postId: string): Promise<boolean>;
    markMessageRead(messageId: string): Promise<void>;
    getConversationMessages(conversationId: string, limit?: number, before?: Date): Promise<PlatformMessage[]>;
    searchMessages(query: string, limit?: number): Promise<PlatformMessage[]>;
    private getOrCreateConversation;
    private uploadMedia;
    private getCurrentUserSync;
}
//# sourceMappingURL=twitter.d.ts.map