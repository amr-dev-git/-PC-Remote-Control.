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
  SocialAccountSchema,
  SocialMessageSchema,
  SocialConversationSchema,
  SocialPostSchema,
  SocialNotificationSchema,
} from '@andrion/shared/types';

const moduleLogger = logger.child({ module: 'social:base' });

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

// Base class for all social platform integrations
export abstract class BaseSocialPlatform {
  protected config: SocialPlatformConfig;
  protected account: SocialAccount | null = null;

  constructor(config: SocialPlatformConfig) {
    this.config = config;
  }

  setAccount(account: SocialAccount): void {
    this.account = account;
  }

  getAccount(): SocialAccount | null {
    return this.account;
  }

  // Decrypt stored access token
  protected getAccessToken(): string {
    if (!this.account) throw new Error('No account set');
    return decrypt(this.account.accessTokenEnc);
  }

  protected getRefreshToken(): string | undefined {
    if (!this.account) return undefined;
    return this.account.refreshTokenEnc ? decrypt(this.account.refreshTokenEnc) : undefined;
  }

  // Encrypt and store tokens
  protected async updateTokens(tokens: AuthTokens): Promise<void> {
    if (!this.account) throw new Error('No account set');

    await prisma.socialAccount.update({
      where: { id: this.account.id },
      data: {
        accessTokenEnc: encrypt(tokens.accessToken),
        refreshTokenEnc: tokens.refreshToken ? encrypt(tokens.refreshToken) : undefined,
        tokenExpiresAt: tokens.expiresAt,
        lastSyncedAt: new Date(),
      },
    });

    // Update local account
    this.account = {
      ...this.account,
      accessTokenEnc: encrypt(tokens.accessToken),
      refreshTokenEnc: tokens.refreshToken ? encrypt(tokens.refreshToken) : this.account.refreshTokenEnc,
      tokenExpiresAt: tokens.expiresAt,
      lastSyncedAt: new Date(),
    };
  }

  // Abstract methods to be implemented by each platform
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

  // Common helper methods
  protected async saveMessage(message: PlatformMessage, conversation: PlatformConversation): Promise<SocialMessage> {
    if (!this.account) throw new Error('No account set');

    const socialMessage = await prisma.socialMessage.upsert({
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

    return SocialMessageSchema.parse(socialMessage);
  }

  protected async saveConversation(conversation: PlatformConversation): Promise<SocialConversation> {
    if (!this.account) throw new Error('No account set');

    const socialConversation = await prisma.socialConversation.upsert({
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

    return SocialConversationSchema.parse(socialConversation);
  }

  protected async saveNotification(notification: PlatformNotification): Promise<SocialNotification> {
    if (!this.account) throw new Error('No account set');

    const socialNotification = await prisma.socialNotification.create({
      data: {
        accountId: this.account.id,
        platform: this.config.platform,
        type: notification.type as any,
        title: notification.title,
        body: notification.body,
        actionUrl: notification.actionUrl,
        priority: notification.priority,
        metadata: notification.metadata || {},
      },
    });

    return SocialNotificationSchema.parse(socialNotification);
  }

  protected async savePost(post: PlatformPost): Promise<SocialPost> {
    if (!this.account) throw new Error('No account set');

    const socialPost = await prisma.socialPost.create({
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

    return SocialPostSchema.parse(socialPost);
  }

  // Rate limiting helper
  protected async withRateLimit<T>(fn: () => Promise<T>): Promise<T> {
    // Simple in-memory rate limiting per platform
    // In production, use Redis-based rate limiting
    return fn();
  }

  // Error handling helper
  protected handleError(error: unknown, operation: string): never {
    const message = error instanceof Error ? error.message : 'Unknown error';
    moduleLogger.error({ platform: this.config.platform, operation, error: message }, 'Platform operation failed');
    throw new Error(`${this.config.name} ${operation} failed: ${message}`);
  }
}

// Platform registry
const platforms: Map<SocialPlatform, BaseSocialPlatform> = new Map();

export function registerPlatform(platform: BaseSocialPlatform): void {
  platforms.set(platform.config.platform, platform);
  moduleLogger.info({ platform: platform.config.platform }, 'Platform registered');
}

export function getPlatform(platform: SocialPlatform): BaseSocialPlatform | undefined {
  return platforms.get(platform);
}

export function getAllPlatforms(): BaseSocialPlatform[] {
  return Array.from(platforms.values());
}

export function getEnabledPlatforms(accounts: SocialAccount[]): BaseSocialPlatform[] {
  const activePlatforms = new Set(accounts.filter(a => a.isActive).map(a => a.platform));
  return Array.from(platforms.values()).filter(p => activePlatforms.has(p.config.platform));
}