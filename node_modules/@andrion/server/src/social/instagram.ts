import axios, { AxiosInstance } from 'axios';
import { BaseSocialPlatform, SocialPlatformConfig, AuthTokens, PlatformUser, PlatformMessage, PlatformConversation, PlatformMedia, PlatformPost, PlatformNotification, SyncResult } from './base';
import { SocialPlatform } from '@andrion/shared/types';
import { config } from '../core/config';
import { logger } from '../core/logger';

const moduleLogger = logger.child({ module: 'social:instagram' });

interface InstagramUser {
  id: string;
  username: string;
  account_type: string;
  media_count: number;
}

interface InstagramMedia {
  id: string;
  caption: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  children?: { data: Array<{ id: string; media_url: string; media_type: string }> };
}

interface InstagramComment {
  id: string;
  text: string;
  username: string;
  timestamp: string;
  like_count: number;
}

interface InstagramConversation {
  id: string;
  participants: Array<{ id: string; username: string }>;
  updated_time: string;
}

interface InstagramMessage {
  id: string;
  conversation_id: string;
  from: { id: string; username: string };
  message: string;
  created_time: string;
  attachments?: Array<{ url: string; type: string }>;
}

export class InstagramPlatform extends BaseSocialPlatform {
  private client: AxiosInstance;
  private graphClient: AxiosInstance;

  constructor() {
    const platformConfig: SocialPlatformConfig = {
      platform: 'instagram',
      name: 'Instagram',
      requiresAuth: true,
      supportsDM: true,
      supportsPosts: true,
      supportsStories: true,
      supportsMedia: true,
      maxMediaCount: 10,
      rateLimits: {
        requestsPerWindow: 200,
        windowMs: 60 * 60 * 1000, // 1 hour
      },
    };

    super(platformConfig);

    this.client = axios.create({
      baseURL: 'https://graph.facebook.com/v19.0',
      timeout: 30000,
    });

    this.graphClient = axios.create({
      baseURL: 'https://graph.facebook.com/v19.0',
      timeout: 30000,
    });

    [this.client, this.graphClient].forEach(client => {
      client.interceptors.request.use(config => {
        const token = this.getAccessToken();
        if (token) {
          config.params = { ...config.params, access_token: token };
        }
        return config;
      });
    });
  }

  async authenticate(authCode: string, redirectUri: string): Promise<AuthTokens> {
    const instagramConfig = config.social.instagram;
    if (!instagramConfig) throw new Error('Instagram not configured');

    const params = new URLSearchParams({
      client_id: instagramConfig.appId,
      client_secret: instagramConfig.appSecret,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      code: authCode,
    });

    const response = await axios.post('https://api.instagram.com/oauth/access_token', params);

    // Exchange for long-lived token
    const longLivedResponse = await axios.get('https://graph.facebook.com/v19.0/oauth/access_token', {
      params: {
        grant_type: 'ig_exchange_token',
        client_secret: instagramConfig.appSecret,
        access_token: response.data.access_token,
      },
    });

    return {
      accessToken: longLivedResponse.data.access_token,
      expiresAt: new Date(Date.now() + longLivedResponse.data.expires_in * 1000),
    };
  }

  async refreshAccessToken(): Promise<AuthTokens> {
    const instagramConfig = config.social.instagram;
    if (!instagramConfig) throw new Error('Instagram not configured');

    const response = await axios.get('https://graph.facebook.com/v19.0/oauth/access_token', {
      params: {
        grant_type: 'ig_refresh_token',
        access_token: this.getAccessToken(),
      },
    });

    return {
      accessToken: response.data.access_token,
      expiresAt: new Date(Date.now() + response.data.expires_in * 1000),
    };
  }

  async getCurrentUser(): Promise<PlatformUser> {
    const response = await this.client.get('/me', {
      params: {
        fields: 'id,username,account_type,media_count',
      },
    });

    const user: InstagramUser = response.data;
    return {
      id: user.id,
      username: user.username,
      displayName: user.username,
      avatarUrl: undefined, // Would need separate call
      metadata: {
        accountType: user.account_type,
        mediaCount: user.media_count,
      },
    };
  }

  async syncMessages(since?: Date): Promise<SyncResult> {
    if (!this.account) throw new Error('No account set');

    const result: SyncResult = { messages: 0, conversations: 0, notifications: 0, errors: [] };

    try {
      // Get conversations
      const conversationsResponse = await this.client.get(`/${this.account.platformUserId}/conversations`, {
        params: {
          fields: 'id,participants,updated_time',
          limit: 50,
        },
      });

      const conversations: InstagramConversation[] = conversationsResponse.data.data || [];

      for (const conv of conversations) {
        // Get messages for each conversation
        const messagesResponse = await this.client.get(`/${conv.id}/messages`, {
          params: {
            fields: 'id,from,message,created_time,attachments',
            limit: 100,
          },
        });

        const messages: InstagramMessage[] = messagesResponse.data.data || [];

        const participants: PlatformUser[] = conv.participants.map(p => ({
          id: p.id,
          username: p.username,
          displayName: p.username,
        }));

        const platformConversation: PlatformConversation = {
          id: conv.id,
          participants,
          lastMessageAt: new Date(conv.updated_time),
        };

        await this.saveConversation(platformConversation);
        result.conversations++;

        for (const msg of messages) {
          const sentAt = new Date(msg.created_time);
          if (since && sentAt <= since) continue;

          const sender = participants.find(p => p.id === msg.from.id) || {
            id: msg.from.id,
            username: msg.from.username,
            displayName: msg.from.username,
          };

          const platformMessage: PlatformMessage = {
            id: msg.id,
            conversationId: conv.id,
            from: sender,
            to: participants.filter(p => p.id !== sender.id),
            content: msg.message,
            media: msg.attachments?.map(a => ({
              type: a.type === 'image' ? 'image' : 'video',
              url: a.url,
              mimeType: a.type === 'image' ? 'image/jpeg' : 'video/mp4',
              size: 0,
            })),
            sentAt,
          };

          await this.saveMessage(platformMessage, platformConversation);
          result.messages++;
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      result.errors.push(`Messages sync: ${message}`);
      moduleLogger.error({ error: message }, 'Instagram messages sync failed');
    }

    return result;
  }

  async syncConversations(): Promise<SyncResult> {
    return { messages: 0, conversations: 0, notifications: 0, errors: [] };
  }

  async syncNotifications(since?: Date): Promise<SyncResult> {
    // Instagram notifications via Graph API
    return { messages: 0, conversations: 0, notifications: 0, errors: [] };
  }

  async sendMessage(conversationId: string, content: string, media?: PlatformMedia[]): Promise<PlatformMessage> {
    const response = await this.client.post(`/${conversationId}/messages`, {
      message: content,
    });

    return {
      id: response.data.id,
      conversationId,
      from: await this.getCurrentUser(),
      to: [],
      content,
      sentAt: new Date(),
    };
  }

  async createPost(post: PlatformPost): Promise<PlatformPost> {
    // Instagram requires media for posts
    if (!post.media || post.media.length === 0) {
      throw new Error('Instagram posts require media');
    }

    // For carousel, upload all media first
    const mediaIds: string[] = [];

    for (const media of post.media) {
      const mediaId = await this.uploadMedia(media);
      if (mediaId) mediaIds.push(mediaId);
    }

    let creationId: string;

    if (mediaIds.length === 1) {
      // Single media
      const response = await this.client.post(`/${this.account?.platformUserId}/media`, {
        image_url: mediaIds[0].startsWith('http') ? mediaIds[0] : undefined,
        video_url: mediaIds[0].startsWith('http') ? mediaIds[0] : undefined,
        caption: post.content,
      });
      creationId = response.data.id;
    } else {
      // Carousel
      const childrenIds: string[] = [];
      for (const mediaId of mediaIds) {
        const childResponse = await this.client.post(`/${this.account?.platformUserId}/media`, {
          image_url: mediaId,
          is_carousel_item: true,
        });
        childrenIds.push(childResponse.data.id);
      }

      const carouselResponse = await this.client.post(`/${this.account?.platformUserId}/media`, {
        media_type: 'CAROUSEL',
        children: childrenIds.join(','),
        caption: post.content,
      });
      creationId = carouselResponse.data.id;
    }

    // Publish
    await this.client.post(`/${this.account?.platformUserId}/media_publish`, {
      creation_id: creationId,
    });

    return {
      id: creationId,
      content: post.content,
      media: post.media,
    };
  }

  async deletePost(postId: string): Promise<boolean> {
    await this.client.delete(`/${postId}`);
    return true;
  }

  async markMessageRead(messageId: string): Promise<void> {
    // Mark as seen
    await this.client.post(`/${messageId}/seen`);
  }

  async getConversationMessages(conversationId: string, limit: number = 50, before?: Date): Promise<PlatformMessage[]> {
    const response = await this.client.get(`/${conversationId}/messages`, {
      params: { fields: 'id,from,message,created_time,attachments', limit },
    });

    return response.data.data?.map((msg: InstagramMessage) => ({
      id: msg.id,
      conversationId,
      from: { id: msg.from.id, username: msg.from.username, displayName: msg.from.username },
      to: [],
      content: msg.message,
      sentAt: new Date(msg.created_time),
    })) || [];
  }

  async searchMessages(query: string, limit: number = 20): Promise<PlatformMessage[]> {
    // Search not available for DMs
    return [];
  }

  private async uploadMedia(media: PlatformMedia): Promise<string | null> {
    try {
      const mediaResponse = await axios.get(media.url, { responseType: 'arraybuffer' });
      const mediaBuffer = Buffer.from(mediaResponse.data);

      // Upload to temporary hosting or use direct URL
      // For Instagram Graph API, we need a publicly accessible URL
      // In production, upload to your own CDN/S3 first
      return media.url;
    } catch (error) {
      moduleLogger.error({ error, mediaUrl: media.url }, 'Media upload failed');
      return null;
    }
  }
}

import { registerPlatform } from './base';
registerPlatform(new InstagramPlatform());