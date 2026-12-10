import { prisma } from '../core/database';
import { logger } from '../core/logger';
import { decrypt, encrypt } from '../core/encryption';
import {
  SocialPlatform,
  SocialAccount,
  SocialMessage,
  SocialConversation,
  SocialPost,
  SocialNotification,
  SocialPlatformSchema,
  SocialAccountSchema,
  SocialMessageSchema,
  SocialConversationSchema,
  SocialPostSchema,
  SocialNotificationSchema,
} from '@andrion/shared/types';
import { getPlatform, getAllPlatforms, getEnabledPlatforms, BaseSocialPlatform, PlatformMessage, PlatformConversation, PlatformMedia, PlatformPost, PlatformNotification, SyncResult } from './base';

const moduleLogger = logger.child({ module: 'social:orchestrator' });

export class SocialOrchestrator {
  private syncIntervals: Map<string, NodeJS.Timeout> = new Map();
  private isSyncing: Map<string, boolean> = new Map();

  // Connect a new social account
  async connectAccount(userId: string, platform: SocialPlatform, authCode: string, redirectUri: string): Promise<SocialAccount> {
    const platformInstance = getPlatform(platform);
    if (!platformInstance) {
      throw new Error(`Platform ${platform} not supported`);
    }

    // Authenticate with platform
    const tokens = await platformInstance.authenticate(authCode, redirectUri);

    // Get user info
    const platformUser = await platformInstance.getCurrentUser();

    // Check if account already exists
    let account = await prisma.socialAccount.findUnique({
      where: {
        platform_platformUserId: {
          platform,
          platformUserId: platformUser.id,
        },
      },
    });

    if (account) {
      // Update existing account
      account = await prisma.socialAccount.update({
        where: { id: account.id },
        data: {
          userId,
          username: platformUser.username,
          displayName: platformUser.displayName,
          avatarUrl: platformUser.avatarUrl,
          accessTokenEnc: encrypt(tokens.accessToken),
          refreshTokenEnc: tokens.refreshToken ? encrypt(tokens.refreshToken) : undefined,
          tokenExpiresAt: tokens.expiresAt,
          isActive: true,
          lastSyncedAt: new Date(),
        },
      });
    } else {
      // Create new account
      account = await prisma.socialAccount.create({
        data: {
          userId,
          platform,
          platformUserId: platformUser.id,
          username: platformUser.username,
          displayName: platformUser.displayName,
          avatarUrl: platformUser.avatarUrl,
          accessTokenEnc: encrypt(tokens.accessToken),
          refreshTokenEnc: tokens.refreshToken ? encrypt(tokens.refreshToken) : undefined,
          tokenExpiresAt: tokens.expiresAt,
          scopes: [],
          isActive: true,
        },
      });
    }

    const socialAccount = SocialAccountSchema.parse(account);

    // Set account on platform instance and do initial sync
    platformInstance.setAccount(socialAccount);
    await this.initialSync(socialAccount);

    // Start periodic sync
    this.startPeriodicSync(socialAccount.id);

    moduleLogger.info({ userId, platform, accountId: account.id }, 'Social account connected');
    return socialAccount;
  }

  // Disconnect a social account
  async disconnectAccount(accountId: string): Promise<void> {
    const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
    if (!account) throw new Error('Account not found');

    // Stop periodic sync
    this.stopPeriodicSync(accountId);

    // Mark as inactive
    await prisma.socialAccount.update({
      where: { id: accountId },
      data: { isActive: false },
    });

    moduleLogger.info({ accountId }, 'Social account disconnected');
  }

  // Get all accounts for a user
  async getUserAccounts(userId: string): Promise<SocialAccount[]> {
    const accounts = await prisma.socialAccount.findMany({
      where: { userId, isActive: true },
      orderBy: { connectedAt: 'desc' },
    });
    return accounts.map(a => SocialAccountSchema.parse(a));
  }

  // Get account by ID
  async getAccount(accountId: string): Promise<SocialAccount | null> {
    const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
    return account ? SocialAccountSchema.parse(account) : null;
  }

  // Perform initial sync for a new account
  private async initialSync(account: SocialAccount): Promise<void> {
    const platformInstance = getPlatform(account.platform);
    if (!platformInstance) return;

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
      await prisma.socialAccount.update({
        where: { id: account.id },
        data: { lastSyncedAt: new Date() },
      });

      moduleLogger.info({ accountId: account.id }, 'Initial sync completed');
    } catch (error) {
      moduleLogger.error({ accountId: account.id, error }, 'Initial sync failed');
    } finally {
      this.isSyncing.delete(account.id);
    }
  }

  // Sync a specific account
  async syncAccount(accountId: string): Promise<SyncResult> {
    const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
    if (!account) throw new Error('Account not found');

    const platformInstance = getPlatform(account.platform);
    if (!platformInstance) throw new Error(`Platform ${account.platform} not supported`);

    if (this.isSyncing.get(accountId)) {
      return { messages: 0, conversations: 0, notifications: 0, errors: ['Already syncing'] };
    }

    platformInstance.setAccount(SocialAccountSchema.parse(account));
    this.isSyncing.set(accountId, true);

    const combinedResult: SyncResult = { messages: 0, conversations: 0, notifications: 0, errors: [] };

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
      } else {
        combinedResult.errors.push(`Messages: ${messagesResult.reason}`);
      }

      if (conversationsResult.status === 'fulfilled') {
        combinedResult.conversations += conversationsResult.value.conversations;
        combinedResult.errors.push(...conversationsResult.value.errors);
      } else {
        combinedResult.errors.push(`Conversations: ${conversationsResult.reason}`);
      }

      if (notificationsResult.status === 'fulfilled') {
        combinedResult.notifications += notificationsResult.value.notifications;
        combinedResult.errors.push(...notificationsResult.value.errors);
      } else {
        combinedResult.errors.push(`Notifications: ${notificationsResult.reason}`);
      }

      await prisma.socialAccount.update({
        where: { id: accountId },
        data: { lastSyncedAt: new Date() },
      });

      moduleLogger.info({ accountId, ...combinedResult }, 'Sync completed');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      combinedResult.errors.push(message);
      moduleLogger.error({ accountId, error: message }, 'Sync failed');
    } finally {
      this.isSyncing.delete(accountId);
    }

    return combinedResult;
  }

  // Sync all accounts for a user
  async syncAllAccounts(userId: string): Promise<Record<string, SyncResult>> {
    const accounts = await this.getUserAccounts(userId);
    const results: Record<string, SyncResult> = {};

    for (const account of accounts) {
      results[account.id] = await this.syncAccount(account.id);
    }

    return results;
  }

  // Start periodic sync for an account
  private startPeriodicSync(accountId: string, intervalMinutes: number = 15): void {
    if (this.syncIntervals.has(accountId)) {
      this.stopPeriodicSync(accountId);
    }

    const interval = setInterval(async () => {
      try {
        await this.syncAccount(accountId);
      } catch (error) {
        moduleLogger.error({ accountId, error }, 'Periodic sync failed');
      }
    }, intervalMinutes * 60 * 1000);

    this.syncIntervals.set(accountId, interval);
    moduleLogger.debug({ accountId, intervalMinutes }, 'Started periodic sync');
  }

  // Stop periodic sync
  private stopPeriodicSync(accountId: string): void {
    const interval = this.syncIntervals.get(accountId);
    if (interval) {
      clearInterval(interval);
      this.syncIntervals.delete(accountId);
      moduleLogger.debug({ accountId }, 'Stopped periodic sync');
    }
  }

  // Get messages across all platforms (unified inbox)
  async getUnifiedMessages(userId: string, options: {
    limit?: number;
    offset?: number;
    unreadOnly?: boolean;
    platforms?: SocialPlatform[];
    conversationId?: string;
  } = {}): Promise<{ messages: SocialMessage[]; total: number }> {
    const accounts = await this.getUserAccounts(userId);
    const accountIds = accounts.map(a => a.id);
    const platformFilter = options.platforms || accounts.map(a => a.platform);

    const where: any = {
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
      prisma.socialMessage.findMany({
        where,
        orderBy: { sentAt: 'desc' },
        take: options.limit || 50,
        skip: options.offset || 0,
      }),
      prisma.socialMessage.count({ where }),
    ]);

    return {
      messages: messages.map(m => SocialMessageSchema.parse(m)),
      total,
    };
  }

  // Get conversations across all platforms
  async getUnifiedConversations(userId: string, options: {
    limit?: number;
    offset?: number;
    platforms?: SocialPlatform[];
    includeArchived?: boolean;
  } = {}): Promise<{ conversations: SocialConversation[]; total: number }> {
    const accounts = await this.getUserAccounts(userId);
    const accountIds = accounts.map(a => a.id);
    const platformFilter = options.platforms || accounts.map(a => a.platform);

    const where: any = {
      accountId: { in: accountIds },
      platform: { in: platformFilter },
    };

    if (!options.includeArchived) {
      where.isArchived = false;
    }

    const [conversations, total] = await Promise.all([
      prisma.socialConversation.findMany({
        where,
        orderBy: { lastMessageAt: 'desc' },
        take: options.limit || 50,
        skip: options.offset || 0,
      }),
      prisma.socialConversation.count({ where }),
    ]);

    return {
      conversations: conversations.map(c => SocialConversationSchema.parse(c)),
      total,
    };
  }

  // Send message via specific account
  async sendMessage(accountId: string, conversationId: string, content: string, media?: PlatformMedia[]): Promise<SocialMessage> {
    const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
    if (!account) throw new Error('Account not found');

    const platformInstance = getPlatform(account.platform);
    if (!platformInstance) throw new Error(`Platform ${account.platform} not supported`);

    platformInstance.setAccount(SocialAccountSchema.parse(account));

    const platformMessage = await platformInstance.sendMessage(conversationId, content, media);

    // Save outbound message
    const socialMessage = await prisma.socialMessage.create({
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
    await prisma.socialConversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return SocialMessageSchema.parse(socialMessage);
  }

  // Create post on specific account
  async createPost(accountId: string, post: PlatformPost): Promise<SocialPost> {
    const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
    if (!account) throw new Error('Account not found');

    const platformInstance = getPlatform(account.platform);
    if (!platformInstance) throw new Error(`Platform ${account.platform} not supported`);

    if (!platformInstance.config.supportsPosts) {
      throw new Error(`Platform ${account.platform} does not support posts`);
    }

    platformInstance.setAccount(SocialAccountSchema.parse(account));

    const platformPost = await platformInstance.createPost(post);

    const socialPost = await prisma.socialPost.create({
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

    return SocialPostSchema.parse(socialPost);
  }

  // Schedule post for later
  async schedulePost(accountId: string, post: PlatformPost, scheduledAt: Date): Promise<SocialPost> {
    return this.createPost(accountId, { ...post, scheduledAt });
  }

  // Get posts for an account
  async getPosts(accountId: string, options: {
    status?: SocialPost['status'];
    limit?: number;
    offset?: number;
  } = {}): Promise<{ posts: SocialPost[]; total: number }> {
    const where: any = { accountId };
    if (options.status) where.status = options.status;

    const [posts, total] = await Promise.all([
      prisma.socialPost.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: options.limit || 20,
        skip: options.offset || 0,
      }),
      prisma.socialPost.count({ where }),
    ]);

    return {
      posts: posts.map(p => SocialPostSchema.parse(p)),
      total,
    };
  }

  // Get notifications across all platforms
  async getNotifications(userId: string, options: {
    limit?: number;
    offset?: number;
    unreadOnly?: boolean;
    platforms?: SocialPlatform[];
  } = {}): Promise<{ notifications: SocialNotification[]; total: number }> {
    const accounts = await this.getUserAccounts(userId);
    const accountIds = accounts.map(a => a.id);
    const platformFilter = options.platforms || accounts.map(a => a.platform);

    const where: any = {
      accountId: { in: accountIds },
      platform: { in: platformFilter },
    };

    if (options.unreadOnly) {
      where.isRead = false;
    }

    const [notifications, total] = await Promise.all([
      prisma.socialNotification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: options.limit || 50,
        skip: options.offset || 0,
      }),
      prisma.socialNotification.count({ where }),
    ]);

    return {
      notifications: notifications.map(n => SocialNotificationSchema.parse(n)),
      total,
    };
  }

  // Mark notification as read
  async markNotificationRead(notificationId: string): Promise<void> {
    await prisma.socialNotification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  // Mark all notifications as read for a user
  async markAllNotificationsRead(userId: string): Promise<number> {
    const accounts = await this.getUserAccounts(userId);
    const accountIds = accounts.map(a => a.id);

    const result = await prisma.socialNotification.updateMany({
      where: { accountId: { in: accountIds }, isRead: false },
      data: { isRead: true },
    });

    return result.count;
  }

  // Search messages across all platforms
  async searchMessages(userId: string, query: string, options: {
    limit?: number;
    platforms?: SocialPlatform[];
  } = {}): Promise<SocialMessage[]> {
    const accounts = await this.getUserAccounts(userId);
    const platformFilter = options.platforms || accounts.map(a => a.platform);

    // Search in database (full-text search would be better with PostgreSQL)
    const messages = await prisma.socialMessage.findMany({
      where: {
        accountId: { in: accounts.map(a => a.id) },
        platform: { in: platformFilter },
        content: { contains: query, mode: 'insensitive' },
      },
      orderBy: { sentAt: 'desc' },
      take: options.limit || 20,
    });

    return messages.map(m => SocialMessageSchema.parse(m));
  }

  // Get supported platforms
  getSupportedPlatforms(): SocialPlatformConfig[] {
    return getAllPlatforms().map(p => p.config);
  }

  // Check if platform is connected for user
  async isPlatformConnected(userId: string, platform: SocialPlatform): Promise<boolean> {
    const account = await prisma.socialAccount.findFirst({
      where: { userId, platform, isActive: true },
    });
    return !!account;
  }

  // Shutdown - stop all sync intervals
  shutdown(): void {
    for (const [accountId, interval] of this.syncIntervals) {
      clearInterval(interval);
    }
    this.syncIntervals.clear();
    moduleLogger.info('Social orchestrator shutdown');
  }
}

// Platform config type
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

// Singleton
let socialOrchestrator: SocialOrchestrator | null = null;

export function getSocialOrchestrator(): SocialOrchestrator {
  if (!socialOrchestrator) {
    socialOrchestrator = new SocialOrchestrator();
  }
  return socialOrchestrator;
}

export function initializeSocialOrchestrator(): SocialOrchestrator {
  return getSocialOrchestrator();
}