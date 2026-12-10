import axios, { AxiosInstance } from 'axios';
import { BaseSocialPlatform, SocialPlatformConfig, AuthTokens, PlatformUser, PlatformMessage, PlatformConversation, PlatformMedia, PlatformPost, PlatformNotification, SyncResult } from './base';
import { SocialPlatform } from '@andrion/shared/types';
import { config } from '../core/config';
import { logger } from '../core/logger';

const moduleLogger = logger.child({ module: 'social:twitter' });

interface TwitterUser {
  id: string;
  username: string;
  name: string;
  profile_image_url?: string;
  verified?: boolean;
  public_metrics?: {
    followers_count: number;
    following_count: number;
    tweet_count: number;
  };
}

interface TwitterTweet {
  id: string;
  text: string;
  author_id: string;
  conversation_id: string;
  created_at: string;
  referenced_tweets?: Array<{ type: string; id: string }>;
  attachments?: { media_keys: string[] };
  public_metrics?: {
    retweet_count: number;
    reply_count: number;
    like_count: number;
    quote_count: number;
  };
}

interface TwitterMedia {
  media_key: string;
  type: 'photo' | 'video' | 'animated_gif';
  url?: string;
  preview_image_url?: string;
  alt_text?: string;
  width?: number;
  height?: number;
  duration_ms?: number;
}

interface TwitterConversation {
  id: string;
  participant_ids: string[];
}

interface TwitterDMEvent {
  id: string;
  type: 'message_create';
  created_timestamp: string;
  message_create: {
    sender_id: string;
    target: { recipient_id: string };
    message_data: {
      text: string;
      attachment?: { media: TwitterMedia };
      entities?: { urls: Array<{ url: string; expanded_url: string }> };
    };
  };
}

export class TwitterPlatform extends BaseSocialPlatform {
  private client: AxiosInstance;
  private userClient: AxiosInstance;

  constructor() {
    const platformConfig: SocialPlatformConfig = {
      platform: 'twitter',
      name: 'Twitter/X',
      requiresAuth: true,
      supportsDM: true,
      supportsPosts: true,
      supportsStories: false,
      supportsMedia: true,
      maxMediaCount: 4,
      rateLimits: {
        requestsPerWindow: 300,
        windowMs: 15 * 60 * 1000, // 15 minutes
      },
    };

    super(platformConfig);

    this.client = axios.create({
      baseURL: 'https://api.twitter.com/2',
      timeout: 30000,
    });

    this.userClient = axios.create({
      baseURL: 'https://api.twitter.com/1.1',
      timeout: 30000,
    });

    // Add auth interceptors
    [this.client, this.userClient].forEach(client => {
      client.interceptors.request.use(config => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      });
    });
  }

  async authenticate(authCode: string, redirectUri: string): Promise<AuthTokens> {
    const twitterConfig = config.social.twitter;
    if (!twitterConfig) throw new Error('Twitter not configured');

    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: authCode,
      redirect_uri: redirectUri,
      code_verifier: 'challenge', // PKCE - in production, store and verify
    });

    const response = await axios.post('https://api.twitter.com/2/oauth2/token', params, {
      auth: {
        username: twitterConfig.clientId,
        password: twitterConfig.clientSecret,
      },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresAt: new Date(Date.now() + response.data.expires_in * 1000),
    };
  }

  async refreshAccessToken(): Promise<AuthTokens> {
    const twitterConfig = config.social.twitter;
    const refreshToken = this.getRefreshToken();

    if (!twitterConfig || !refreshToken) {
      throw new Error('Twitter not configured or no refresh token');
    }

    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    });

    const response = await axios.post('https://api.twitter.com/2/oauth2/token', params, {
      auth: {
        username: twitterConfig.clientId,
        password: twitterConfig.clientSecret,
      },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresAt: new Date(Date.now() + response.data.expires_in * 1000),
    };
  }

  async getCurrentUser(): Promise<PlatformUser> {
    const response = await this.client.get('/users/me', {
      params: {
        'user.fields': 'profile_image_url,verified,public_metrics',
      },
    });

    const user: TwitterUser = response.data.data;
    return {
      id: user.id,
      username: user.username,
      displayName: user.name,
      avatarUrl: user.profile_image_url?.replace('_normal', '_400x400'),
      metadata: {
        verified: user.verified,
        metrics: user.public_metrics,
      },
    };
  }

  async syncMessages(since?: Date): Promise<SyncResult> {
    if (!this.account) throw new Error('No account set');

    const result: SyncResult = { messages: 0, conversations: 0, notifications: 0, errors: [] };

    try {
      // Get DM conversations
      const dmResponse = await this.userClient.get('/direct_messages/events/list.json', {
        params: {
          count: 50,
        },
      });

      const events: TwitterDMEvent[] = dmResponse.data.events || [];
      const userCache = new Map<string, PlatformUser>();

      // Fetch users for DMs
      const userIds = new Set<string>();
      events.forEach(event => {
        userIds.add(event.message_create.sender_id);
        userIds.add(event.message_create.target.recipient_id);
      });

      if (userIds.size > 0) {
        const usersResponse = await this.client.get('/users', {
          params: {
            ids: Array.from(userIds).join(','),
            'user.fields': 'profile_image_url,verified',
          },
        });

        usersResponse.data.data?.forEach((u: TwitterUser) => {
          userCache.set(u.id, {
            id: u.id,
            username: u.username,
            displayName: u.name,
            avatarUrl: u.profile_image_url?.replace('_normal', '_400x400'),
          });
        });
      }

      // Process DM events
      for (const event of events) {
        const msg = event.message_create;
        const sender = userCache.get(msg.sender_id);
        const recipient = userCache.get(msg.target.recipient_id);

        if (!sender || !recipient) continue;

        const conversationId = [msg.sender_id, msg.target.recipient_id].sort().join('_');
        const sentAt = new Date(parseInt(event.created_timestamp));

        if (since && sentAt <= since) continue;

        // Get or create conversation
        let conversation = await this.getOrCreateConversation(conversationId, [sender, recipient]);

        const platformMessage: PlatformMessage = {
          id: event.id,
          conversationId,
          from: sender,
          to: [recipient],
          content: msg.message_data.text,
          sentAt,
          metadata: {
            dmEventType: event.type,
          },
        };

        await this.saveMessage(platformMessage, conversation);
        result.messages++;
      }

      result.conversations = userCache.size;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      result.errors.push(`Messages sync: ${message}`);
      moduleLogger.error({ error: message }, 'Twitter messages sync failed');
    }

    return result;
  }

  async syncConversations(): Promise<SyncResult> {
    // Conversations are synced with messages
    return { messages: 0, conversations: 0, notifications: 0, errors: [] };
  }

  async syncNotifications(since?: Date): Promise<SyncResult> {
    // Twitter notifications require premium API
    return { messages: 0, conversations: 0, notifications: 0, errors: ['Notifications require Twitter Premium API'] };
  }

  async sendMessage(conversationId: string, content: string, media?: PlatformMedia[]): Promise<PlatformMessage> {
    const [recipientId] = conversationId.split('_').filter(id => id !== this.getCurrentUserSync()?.id);

    const response = await this.userClient.post('/direct_messages/events/new.json', {
      event: {
        type: 'message_create',
        message_create: {
          target: { recipient_id: recipientId },
          message_data: { text: content },
        },
      },
    });

    const event: TwitterDMEvent = response.data.event;
    const sender = await this.getCurrentUserSync();
    const sentAt = new Date(parseInt(event.created_timestamp));

    return {
      id: event.id,
      conversationId,
      from: sender!,
      to: [{ id: recipientId, username: '', displayName: '' }],
      content,
      sentAt,
    };
  }

  async createPost(post: PlatformPost): Promise<PlatformPost> {
    const mediaIds: string[] = [];

    // Upload media if provided
    if (post.media && post.media.length > 0) {
      for (const media of post.media) {
        const mediaId = await this.uploadMedia(media);
        if (mediaId) mediaIds.push(mediaId);
      }
    }

    const payload: Record<string, unknown> = { text: post.content };
    if (mediaIds.length > 0) {
      payload.media = { media_ids: mediaIds };
    }

    if (post.scheduledAt) {
      // Twitter doesn't support native scheduling via API v2
      // Would need to queue and post at scheduled time
      payload.scheduled_at = post.scheduledAt.toISOString();
    }

    const response = await this.client.post('/tweets', payload);
    const tweet: TwitterTweet = response.data.data;

    return {
      id: tweet.id,
      content: tweet.text,
      media: post.media,
    };
  }

  async deletePost(postId: string): Promise<boolean> {
    await this.client.delete(`/tweets/${postId}`);
    return true;
  }

  async markMessageRead(messageId: string): Promise<void> {
    // Mark DM as read - requires specific endpoint
    await this.userClient.post('/direct_messages/indicate_typing.json', {
      recipient_id: messageId, // This is a placeholder
    });
  }

  async getConversationMessages(conversationId: string, limit: number = 50, before?: Date): Promise<PlatformMessage[]> {
    const response = await this.userClient.get('/direct_messages/events/list.json', {
      params: { count: limit },
    });

    const events: TwitterDMEvent[] = response.data.events || [];
    const messages: PlatformMessage[] = [];

    for (const event of events) {
      const msg = event.message_create;
      const sentAt = new Date(parseInt(event.created_timestamp));

      if (before && sentAt >= before) continue;

      messages.push({
        id: event.id,
        conversationId,
        from: { id: msg.sender_id, username: '', displayName: '' },
        to: [{ id: msg.target.recipient_id, username: '', displayName: '' }],
        content: msg.message_data.text,
        sentAt,
      });
    }

    return messages;
  }

  async searchMessages(query: string, limit: number = 20): Promise<PlatformMessage[]> {
    // Search tweets (not DMs) - DMs search not available via API
    const response = await this.client.get('/tweets/search/recent', {
      params: {
        query,
        max_results: limit,
        'tweet.fields': 'author_id,conversation_id,created_at',
        expansions: 'author_id',
      },
    });

    const tweets: TwitterTweet[] = response.data.data || [];
    const users = new Map<string, PlatformUser>();

    response.data.includes?.users?.forEach((u: TwitterUser) => {
      users.set(u.id, {
        id: u.id,
        username: u.username,
        displayName: u.name,
        avatarUrl: u.profile_image_url?.replace('_normal', '_400x400'),
      });
    });

    return tweets.map(tweet => ({
      id: tweet.id,
      conversationId: tweet.conversation_id,
      from: users.get(tweet.author_id) || { id: tweet.author_id, username: '', displayName: '' },
      to: [],
      content: tweet.text,
      sentAt: new Date(tweet.created_at),
    }));
  }

  // Helper methods
  private async getOrCreateConversation(conversationId: string, participants: PlatformUser[]): Promise<PlatformConversation> {
    return {
      id: conversationId,
      participants,
      lastMessageAt: new Date(),
    };
  }

  private async uploadMedia(media: PlatformMedia): Promise<string | null> {
    try {
      // Download media first
      const mediaResponse = await axios.get(media.url, { responseType: 'arraybuffer' });
      const mediaBuffer = Buffer.from(mediaResponse.data);

      // Upload to Twitter
      const formData = new FormData();
      const blob = new Blob([mediaBuffer], { type: media.mimeType });
      formData.append('media', blob, 'media');

      const response = await this.userClient.post('/media/upload.json', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      return response.data.media_id_string;
    } catch (error) {
      moduleLogger.error({ error, mediaUrl: media.url }, 'Media upload failed');
      return null;
    }
  }

  private getCurrentUserSync(): PlatformUser | null {
    // This is a synchronous helper - in practice, cache the user
    return null;
  }
}

// Register the platform
import { registerPlatform } from './base';
registerPlatform(new TwitterPlatform());