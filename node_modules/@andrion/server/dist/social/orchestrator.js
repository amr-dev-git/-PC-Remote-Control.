"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialOrchestrator = void 0;
exports.getSocialOrchestrator = getSocialOrchestrator;
exports.initializeSocialOrchestrator = initializeSocialOrchestrator;
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const encryption_1 = require("../core/encryption");
const types_1 = require("@andrion/shared/types");
const base_1 = require("./base");
const moduleLogger = logger_1.logger.child({ module: 'social:orchestrator' });
class SocialOrchestrator {
    syncIntervals = new Map();
    isSyncing = new Map();
    // Connect a new social account
    async connectAccount(userId, platform, authCode, redirectUri) {
        const platformInstance = (0, base_1.getPlatform)(platform);
        if (!platformInstance) {
            throw new Error(`Platform ${platform} not supported`);
        }
        // Authenticate with platform
        const tokens = await platformInstance.authenticate(authCode, redirectUri);
        // Get user info
        const platformUser = await platformInstance.getCurrentUser();
        // Check if account already exists
        let account = await database_1.prisma.socialAccount.findUnique({
            where: {
                platform_platformUserId: {
                    platform,
                    platformUserId: platformUser.id,
                },
            },
        });
        if (account) {
            // Update existing account
            account = await database_1.prisma.socialAccount.update({
                where: { id: account.id },
                data: {
                    userId,
                    username: platformUser.username,
                    displayName: platformUser.displayName,
                    avatarUrl: platformUser.avatarUrl,
                    accessTokenEnc: (0, encryption_1.encrypt)(tokens.accessToken),
                    refreshTokenEnc: tokens.refreshToken ? (0, encryption_1.encrypt)(tokens.refreshToken) : undefined,
                    tokenExpiresAt: tokens.expiresAt,
                    isActive: true,
                    lastSyncedAt: new Date(),
                },
            });
        }
        else {
            // Create new account
            account = await database_1.prisma.socialAccount.create({
                data: {
                    userId,
                    platform,
                    platformUserId: platformUser.id,
                    username: platformUser.username,
                    displayName: platformUser.displayName,
                    avatarUrl: platformUser.avatarUrl,
                    accessTokenEnc: (0, encryption_1.encrypt)(tokens.accessToken),
                    refreshTokenEnc: tokens.refreshToken ? (0, encryption_1.encrypt)(tokens.refreshToken) : undefined,
                    tokenExpiresAt: tokens.expiresAt,
                    scopes: [],
                    isActive: true,
                },
            });
        }
        const socialAccount = types_1.SocialAccountSchema.parse(account);
        // Set account on platform instance and do initial sync
        platformInstance.setAccount(socialAccount);
        await this.initialSync(socialAccount);
        // Start periodic sync
        this.startPeriodicSync(socialAccount.id);
        moduleLogger.info({ userId, platform, accountId: account.id }, 'Social account connected');
        return socialAccount;
    }
    // Disconnect a social account
    async disconnectAccount(accountId) {
        const account = await database_1.prisma.socialAccount.findUnique({ where: { id: accountId } });
        if (!account)
            throw new Error('Account not found');
        // Stop periodic sync
        this.stopPeriodicSync(accountId);
        // Mark as inactive
        await database_1.prisma.socialAccount.update({
            where: { id: accountId },
            data: { isActive: false },
        });
        moduleLogger.info({ accountId }, 'Social account disconnected');
    }
    // Get all accounts for a user
    async getUserAccounts(userId) {
        const accounts = await database_1.prisma.socialAccount.findMany({
            where: { userId, isActive: true },
            orderBy: { connectedAt: 'desc' },
        });
        return accounts.map(a => types_1.SocialAccountSchema.parse(a));
    }
    // Get account by ID
    async getAccount(accountId) {
        const account = await database_1.prisma.socialAccount.findUnique({ where: { id: accountId } });
        return account ? types_1.SocialAccountSchema.parse(account) : null;
    }
    // Perform initial sync for a new account
    async initialSync(account) {
        const platformInstance = (0, base_1.getPlatform)(account.platform);
        if (!platformInstance)
            return;
        platformInstance.setAccount(account);
        this.isSyncing.set(account.id, true);
        try {
            moduleLogger.info({ accountId: account.id }, 'Starting initial sync');
            // Sync conversations first
            await platformInstance.syncConversations();
            // Sync messages
            await platformInstance.syncMessages();
            // Sync notifications
            await platformInstance.syncNotifications();
            // Update last synced time
            await database_1.prisma.socialAccount.update({
                where: { id: account.id },
                data: { lastSyncedAt: new Date() },
            });
            moduleLogger.info({ accountId: account.id }, 'Initial sync completed');
        }
        catch (error) {
            moduleLogger.error({ accountId: account.id, error }, 'Initial sync failed');
        }
        finally {
            this.isSyncing.delete(account.id);
        }
    }
    // Sync a specific account
    async syncAccount(accountId) {
        const account = await database_1.prisma.socialAccount.findUnique({ where: { id: accountId } });
        if (!account)
            throw new Error('Account not found');
        const platformInstance = (0, base_1.getPlatform)(account.platform);
        if (!platformInstance)
            throw new Error(`Platform ${account.platform} not supported`);
        if (this.isSyncing.get(accountId)) {
            return { messages: 0, conversations: 0, notifications: 0, errors: ['Already syncing'] };
        }
        platformInstance.setAccount(types_1.SocialAccountSchema.parse(account));
        this.isSyncing.set(accountId, true);
        const combinedResult = { messages: 0, conversations: 0, notifications: 0, errors: [] };
        try {
            moduleLogger.info({ accountId }, 'Starting sync');
            const [messagesResult, conversationsResult, notificationsResult] = await Promise.allSettled([
                platformInstance.syncMessages(account.lastSyncedAt || undefined),
                platformInstance.syncConversations(),
                platformInstance.syncNotifications(account.lastSyncedAt || undefined),
            ]);
            if (messagesResult.status === 'fulfilled') {
                combinedResult.messages += messagesResult.value.messages;
                combinedResult.conversations += messagesResult.value.conversations;
                combinedResult.errors.push(...messagesResult.value.errors);
            }
            else {
                combinedResult.errors.push(`Messages: ${messagesResult.reason}`);
            }
            if (conversationsResult.status === 'fulfilled') {
                combinedResult.conversations += conversationsResult.value.conversations;
                combinedResult.errors.push(...conversationsResult.value.errors);
            }
            else {
                combinedResult.errors.push(`Conversations: ${conversationsResult.reason}`);
            }
            if (notificationsResult.status === 'fulfilled') {
                combinedResult.notifications += notificationsResult.value.notifications;
                combinedResult.errors.push(...notificationsResult.value.errors);
            }
            else {
                combinedResult.errors.push(`Notifications: ${notificationsResult.reason}`);
            }
            await database_1.prisma.socialAccount.update({
                where: { id: accountId },
                data: { lastSyncedAt: new Date() },
            });
            moduleLogger.info({ accountId, ...combinedResult }, 'Sync completed');
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            combinedResult.errors.push(message);
            moduleLogger.error({ accountId, error: message }, 'Sync failed');
        }
        finally {
            this.isSyncing.delete(accountId);
        }
        return combinedResult;
    }
    // Sync all accounts for a user
    async syncAllAccounts(userId) {
        const accounts = await this.getUserAccounts(userId);
        const results = {};
        for (const account of accounts) {
            results[account.id] = await this.syncAccount(account.id);
        }
        return results;
    }
    // Start periodic sync for an account
    startPeriodicSync(accountId, intervalMinutes = 15) {
        if (this.syncIntervals.has(accountId)) {
            this.stopPeriodicSync(accountId);
        }
        const interval = setInterval(async () => {
            try {
                await this.syncAccount(accountId);
            }
            catch (error) {
                moduleLogger.error({ accountId, error }, 'Periodic sync failed');
            }
        }, intervalMinutes * 60 * 1000);
        this.syncIntervals.set(accountId, interval);
        moduleLogger.debug({ accountId, intervalMinutes }, 'Started periodic sync');
    }
    // Stop periodic sync
    stopPeriodicSync(accountId) {
        const interval = this.syncIntervals.get(accountId);
        if (interval) {
            clearInterval(interval);
            this.syncIntervals.delete(accountId);
            moduleLogger.debug({ accountId }, 'Stopped periodic sync');
        }
    }
    // Get messages across all platforms (unified inbox)
    async getUnifiedMessages(userId, options = {}) {
        const accounts = await this.getUserAccounts(userId);
        const accountIds = accounts.map(a => a.id);
        const platformFilter = options.platforms || accounts.map(a => a.platform);
        const where = {
            accountId: { in: accountIds },
            platform: { in: platformFilter },
        };
        if (options.unreadOnly) {
            where.isRead = false;
        }
        if (options.conversationId) {
            where.conversationId = options.conversationId;
        }
        const [messages, total] = await Promise.all([
            database_1.prisma.socialMessage.findMany({
                where,
                orderBy: { sentAt: 'desc' },
                take: options.limit || 50,
                skip: options.offset || 0,
            }),
            database_1.prisma.socialMessage.count({ where }),
        ]);
        return {
            messages: messages.map(m => types_1.SocialMessageSchema.parse(m)),
            total,
        };
    }
    // Get conversations across all platforms
    async getUnifiedConversations(userId, options = {}) {
        const accounts = await this.getUserAccounts(userId);
        const accountIds = accounts.map(a => a.id);
        const platformFilter = options.platforms || accounts.map(a => a.platform);
        const where = {
            accountId: { in: accountIds },
            platform: { in: platformFilter },
        };
        if (!options.includeArchived) {
            where.isArchived = false;
        }
        const [conversations, total] = await Promise.all([
            database_1.prisma.socialConversation.findMany({
                where,
                orderBy: { lastMessageAt: 'desc' },
                take: options.limit || 50,
                skip: options.offset || 0,
            }),
            database_1.prisma.socialConversation.count({ where }),
        ]);
        return {
            conversations: conversations.map(c => types_1.SocialConversationSchema.parse(c)),
            total,
        };
    }
    // Send message via specific account
    async sendMessage(accountId, conversationId, content, media) {
        const account = await database_1.prisma.socialAccount.findUnique({ where: { id: accountId } });
        if (!account)
            throw new Error('Account not found');
        const platformInstance = (0, base_1.getPlatform)(account.platform);
        if (!platformInstance)
            throw new Error(`Platform ${account.platform} not supported`);
        platformInstance.setAccount(types_1.SocialAccountSchema.parse(account));
        const platformMessage = await platformInstance.sendMessage(conversationId, content, media);
        // Save outbound message
        const socialMessage = await database_1.prisma.socialMessage.create({
            data: {
                accountId,
                platform: account.platform,
                platformMessageId: platformMessage.id,
                conversationId,
                direction: 'outbound',
                fromId: platformMessage.from.id,
                fromUsername: platformMessage.from.username,
                fromDisplayName: platformMessage.from.displayName,
                fromAvatarUrl: platformMessage.from.avatarUrl,
                toParticipants: platformMessage.to,
                content: platformMessage.content,
                media: platformMessage.media,
                sentAt: platformMessage.sentAt,
                receivedAt: new Date(),
                isRead: true,
            },
        });
        // Update conversation last message time
        await database_1.prisma.socialConversation.update({
            where: { id: conversationId },
            data: { lastMessageAt: new Date() },
        });
        return types_1.SocialMessageSchema.parse(socialMessage);
    }
    // Create post on specific account
    async createPost(accountId, post) {
        const account = await database_1.prisma.socialAccount.findUnique({ where: { id: accountId } });
        if (!account)
            throw new Error('Account not found');
        const platformInstance = (0, base_1.getPlatform)(account.platform);
        if (!platformInstance)
            throw new Error(`Platform ${account.platform} not supported`);
        if (!platformInstance.config.supportsPosts) {
            throw new Error(`Platform ${account.platform} does not support posts`);
        }
        platformInstance.setAccount(types_1.SocialAccountSchema.parse(account));
        const platformPost = await platformInstance.createPost(post);
        const socialPost = await database_1.prisma.socialPost.create({
            data: {
                accountId,
                platform: account.platform,
                platformPostId: platformPost.id,
                content: post.content,
                media: post.media,
                status: post.scheduledAt ? 'scheduled' : 'published',
                scheduledAt: post.scheduledAt,
                publishedAt: post.scheduledAt ? null : new Date(),
                aiGenerated: post.metadata?.aiGenerated || false,
                aiPrompt: post.metadata?.aiPrompt,
                metadata: post.metadata || {},
            },
        });
        return types_1.SocialPostSchema.parse(socialPost);
    }
    // Schedule post for later
    async schedulePost(accountId, post, scheduledAt) {
        return this.createPost(accountId, { ...post, scheduledAt });
    }
    // Get posts for an account
    async getPosts(accountId, options = {}) {
        const where = { accountId };
        if (options.status)
            where.status = options.status;
        const [posts, total] = await Promise.all([
            database_1.prisma.socialPost.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: options.limit || 20,
                skip: options.offset || 0,
            }),
            database_1.prisma.socialPost.count({ where }),
        ]);
        return {
            posts: posts.map(p => types_1.SocialPostSchema.parse(p)),
            total,
        };
    }
    // Get notifications across all platforms
    async getNotifications(userId, options = {}) {
        const accounts = await this.getUserAccounts(userId);
        const accountIds = accounts.map(a => a.id);
        const platformFilter = options.platforms || accounts.map(a => a.platform);
        const where = {
            accountId: { in: accountIds },
            platform: { in: platformFilter },
        };
        if (options.unreadOnly) {
            where.isRead = false;
        }
        const [notifications, total] = await Promise.all([
            database_1.prisma.socialNotification.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: options.limit || 50,
                skip: options.offset || 0,
            }),
            database_1.prisma.socialNotification.count({ where }),
        ]);
        return {
            notifications: notifications.map(n => types_1.SocialNotificationSchema.parse(n)),
            total,
        };
    }
    // Mark notification as read
    async markNotificationRead(notificationId) {
        await database_1.prisma.socialNotification.update({
            where: { id: notificationId },
            data: { isRead: true },
        });
    }
    // Mark all notifications as read for a user
    async markAllNotificationsRead(userId) {
        const accounts = await this.getUserAccounts(userId);
        const accountIds = accounts.map(a => a.id);
        const result = await database_1.prisma.socialNotification.updateMany({
            where: { accountId: { in: accountIds }, isRead: false },
            data: { isRead: true },
        });
        return result.count;
    }
    // Search messages across all platforms
    async searchMessages(userId, query, options = {}) {
        const accounts = await this.getUserAccounts(userId);
        const platformFilter = options.platforms || accounts.map(a => a.platform);
        // Search in database (full-text search would be better with PostgreSQL)
        const messages = await database_1.prisma.socialMessage.findMany({
            where: {
                accountId: { in: accounts.map(a => a.id) },
                platform: { in: platformFilter },
                content: { contains: query, mode: 'insensitive' },
            },
            orderBy: { sentAt: 'desc' },
            take: options.limit || 20,
        });
        return messages.map(m => types_1.SocialMessageSchema.parse(m));
    }
    // Get supported platforms
    getSupportedPlatforms() {
        return (0, base_1.getAllPlatforms)().map(p => p.config);
    }
    // Check if platform is connected for user
    async isPlatformConnected(userId, platform) {
        const account = await database_1.prisma.socialAccount.findFirst({
            where: { userId, platform, isActive: true },
        });
        return !!account;
    }
    // Shutdown - stop all sync intervals
    shutdown() {
        for (const [accountId, interval] of this.syncIntervals) {
            clearInterval(interval);
        }
        this.syncIntervals.clear();
        moduleLogger.info('Social orchestrator shutdown');
    }
}
exports.SocialOrchestrator = SocialOrchestrator;
// Singleton
let socialOrchestrator = null;
function getSocialOrchestrator() {
    if (!socialOrchestrator) {
        socialOrchestrator = new SocialOrchestrator();
    }
    return socialOrchestrator;
}
function initializeSocialOrchestrator() {
    return getSocialOrchestrator();
}
