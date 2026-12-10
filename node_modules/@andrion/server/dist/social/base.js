"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseSocialPlatform = void 0;
exports.registerPlatform = registerPlatform;
exports.getPlatform = getPlatform;
exports.getAllPlatforms = getAllPlatforms;
exports.getEnabledPlatforms = getEnabledPlatforms;
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const encryption_1 = require("../core/encryption");
const types_1 = require("@andrion/shared/types");
const moduleLogger = logger_1.logger.child({ module: 'social:base' });
// Base class for all social platform integrations
class BaseSocialPlatform {
    config;
    account = null;
    constructor(config) {
        this.config = config;
    }
    setAccount(account) {
        this.account = account;
    }
    getAccount() {
        return this.account;
    }
    // Decrypt stored access token
    getAccessToken() {
        if (!this.account)
            throw new Error('No account set');
        return (0, encryption_1.decrypt)(this.account.accessTokenEnc);
    }
    getRefreshToken() {
        if (!this.account)
            return undefined;
        return this.account.refreshTokenEnc ? (0, encryption_1.decrypt)(this.account.refreshTokenEnc) : undefined;
    }
    // Encrypt and store tokens
    async updateTokens(tokens) {
        if (!this.account)
            throw new Error('No account set');
        await database_1.prisma.socialAccount.update({
            where: { id: this.account.id },
            data: {
                accessTokenEnc: (0, encryption_1.encrypt)(tokens.accessToken),
                refreshTokenEnc: tokens.refreshToken ? (0, encryption_1.encrypt)(tokens.refreshToken) : undefined,
                tokenExpiresAt: tokens.expiresAt,
                lastSyncedAt: new Date(),
            },
        });
        // Update local account
        this.account = {
            ...this.account,
            accessTokenEnc: (0, encryption_1.encrypt)(tokens.accessToken),
            refreshTokenEnc: tokens.refreshToken ? (0, encryption_1.encrypt)(tokens.refreshToken) : this.account.refreshTokenEnc,
            tokenExpiresAt: tokens.expiresAt,
            lastSyncedAt: new Date(),
        };
    }
    // Common helper methods
    async saveMessage(message, conversation) {
        if (!this.account)
            throw new Error('No account set');
        const socialMessage = await database_1.prisma.socialMessage.upsert({
            where: {
                accountId_platformMessageId: {
                    accountId: this.account.id,
                    platformMessageId: message.id,
                },
            },
            create: {
                accountId: this.account.id,
                platform: this.config.platform,
                platformMessageId: message.id,
                conversationId: conversation.id,
                direction: 'inbound', // Will be updated for outbound
                fromId: message.from.id,
                fromUsername: message.from.username,
                fromDisplayName: message.from.displayName,
                fromAvatarUrl: message.from.avatarUrl,
                toParticipants: message.to.map(u => ({
                    id: u.id,
                    username: u.username,
                    displayName: u.displayName,
                })),
                content: message.content,
                media: message.media,
                sentAt: message.sentAt,
                receivedAt: new Date(),
                metadata: message.metadata || {},
            },
            update: {
                content: message.content,
                media: message.media,
                isRead: false,
                metadata: message.metadata || {},
            },
        });
        return types_1.SocialMessageSchema.parse(socialMessage);
    }
    async saveConversation(conversation) {
        if (!this.account)
            throw new Error('No account set');
        const socialConversation = await database_1.prisma.socialConversation.upsert({
            where: {
                accountId_platformConversationId: {
                    accountId: this.account.id,
                    platformConversationId: conversation.id,
                },
            },
            create: {
                accountId: this.account.id,
                platform: this.config.platform,
                platformConversationId: conversation.id,
                title: conversation.title,
                participants: conversation.participants.map(u => ({
                    id: u.id,
                    username: u.username,
                    displayName: u.displayName,
                    avatarUrl: u.avatarUrl,
                })),
                lastMessageAt: conversation.lastMessageAt,
                metadata: conversation.metadata || {},
            },
            update: {
                title: conversation.title,
                participants: conversation.participants.map(u => ({
                    id: u.id,
                    username: u.username,
                    displayName: u.displayName,
                    avatarUrl: u.avatarUrl,
                })),
                lastMessageAt: conversation.lastMessageAt,
                metadata: conversation.metadata || {},
            },
        });
        return types_1.SocialConversationSchema.parse(socialConversation);
    }
    async saveNotification(notification) {
        if (!this.account)
            throw new Error('No account set');
        const socialNotification = await database_1.prisma.socialNotification.create({
            data: {
                accountId: this.account.id,
                platform: this.config.platform,
                type: notification.type,
                title: notification.title,
                body: notification.body,
                actionUrl: notification.actionUrl,
                priority: notification.priority,
                metadata: notification.metadata || {},
            },
        });
        return types_1.SocialNotificationSchema.parse(socialNotification);
    }
    async savePost(post) {
        if (!this.account)
            throw new Error('No account set');
        const socialPost = await database_1.prisma.socialPost.create({
            data: {
                accountId: this.account.id,
                platform: this.config.platform,
                platformPostId: post.id,
                content: post.content,
                media: post.media,
                status: post.scheduledAt ? 'scheduled' : 'published',
                scheduledAt: post.scheduledAt,
                publishedAt: post.scheduledAt ? null : new Date(),
                metadata: post.metadata || {},
            },
        });
        return types_1.SocialPostSchema.parse(socialPost);
    }
    // Rate limiting helper
    async withRateLimit(fn) {
        // Simple in-memory rate limiting per platform
        // In production, use Redis-based rate limiting
        return fn();
    }
    // Error handling helper
    handleError(error, operation) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        moduleLogger.error({ platform: this.config.platform, operation, error: message }, 'Platform operation failed');
        throw new Error(`${this.config.name} ${operation} failed: ${message}`);
    }
}
exports.BaseSocialPlatform = BaseSocialPlatform;
// Platform registry
const platforms = new Map();
function registerPlatform(platform) {
    platforms.set(platform.config.platform, platform);
    moduleLogger.info({ platform: platform.config.platform }, 'Platform registered');
}
function getPlatform(platform) {
    return platforms.get(platform);
}
function getAllPlatforms() {
    return Array.from(platforms.values());
}
function getEnabledPlatforms(accounts) {
    const activePlatforms = new Set(accounts.filter(a => a.isActive).map(a => a.platform));
    return Array.from(platforms.values()).filter(p => activePlatforms.has(p.config.platform));
}
