"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstagramPlatform = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
const moduleLogger = logger_1.logger.child({ module: 'social:instagram' });
class InstagramPlatform extends base_1.BaseSocialPlatform {
    client;
    graphClient;
    constructor() {
        const platformConfig = {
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
        this.client = axios_1.default.create({
            baseURL: 'https://graph.facebook.com/v19.0',
            timeout: 30000,
        });
        this.graphClient = axios_1.default.create({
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
    async authenticate(authCode, redirectUri) {
        const instagramConfig = config_1.config.social.instagram;
        if (!instagramConfig)
            throw new Error('Instagram not configured');
        const params = new URLSearchParams({
            client_id: instagramConfig.appId,
            client_secret: instagramConfig.appSecret,
            grant_type: 'authorization_code',
            redirect_uri: redirectUri,
            code: authCode,
        });
        const response = await axios_1.default.post('https://api.instagram.com/oauth/access_token', params);
        // Exchange for long-lived token
        const longLivedResponse = await axios_1.default.get('https://graph.facebook.com/v19.0/oauth/access_token', {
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
    async refreshAccessToken() {
        const instagramConfig = config_1.config.social.instagram;
        if (!instagramConfig)
            throw new Error('Instagram not configured');
        const response = await axios_1.default.get('https://graph.facebook.com/v19.0/oauth/access_token', {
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
    async getCurrentUser() {
        const response = await this.client.get('/me', {
            params: {
                fields: 'id,username,account_type,media_count',
            },
        });
        const user = response.data;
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
    async syncMessages(since) {
        if (!this.account)
            throw new Error('No account set');
        const result = { messages: 0, conversations: 0, notifications: 0, errors: [] };
        try {
            // Get conversations
            const conversationsResponse = await this.client.get(`/${this.account.platformUserId}/conversations`, {
                params: {
                    fields: 'id,participants,updated_time',
                    limit: 50,
                },
            });
            const conversations = conversationsResponse.data.data || [];
            for (const conv of conversations) {
                // Get messages for each conversation
                const messagesResponse = await this.client.get(`/${conv.id}/messages`, {
                    params: {
                        fields: 'id,from,message,created_time,attachments',
                        limit: 100,
                    },
                });
                const messages = messagesResponse.data.data || [];
                const participants = conv.participants.map(p => ({
                    id: p.id,
                    username: p.username,
                    displayName: p.username,
                }));
                const platformConversation = {
                    id: conv.id,
                    participants,
                    lastMessageAt: new Date(conv.updated_time),
                };
                await this.saveConversation(platformConversation);
                result.conversations++;
                for (const msg of messages) {
                    const sentAt = new Date(msg.created_time);
                    if (since && sentAt <= since)
                        continue;
                    const sender = participants.find(p => p.id === msg.from.id) || {
                        id: msg.from.id,
                        username: msg.from.username,
                        displayName: msg.from.username,
                    };
                    const platformMessage = {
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
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            result.errors.push(`Messages sync: ${message}`);
            moduleLogger.error({ error: message }, 'Instagram messages sync failed');
        }
        return result;
    }
    async syncConversations() {
        return { messages: 0, conversations: 0, notifications: 0, errors: [] };
    }
    async syncNotifications(since) {
        // Instagram notifications via Graph API
        return { messages: 0, conversations: 0, notifications: 0, errors: [] };
    }
    async sendMessage(conversationId, content, media) {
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
    async createPost(post) {
        // Instagram requires media for posts
        if (!post.media || post.media.length === 0) {
            throw new Error('Instagram posts require media');
        }
        // For carousel, upload all media first
        const mediaIds = [];
        for (const media of post.media) {
            const mediaId = await this.uploadMedia(media);
            if (mediaId)
                mediaIds.push(mediaId);
        }
        let creationId;
        if (mediaIds.length === 1) {
            // Single media
            const response = await this.client.post(`/${this.account?.platformUserId}/media`, {
                image_url: mediaIds[0].startsWith('http') ? mediaIds[0] : undefined,
                video_url: mediaIds[0].startsWith('http') ? mediaIds[0] : undefined,
                caption: post.content,
            });
            creationId = response.data.id;
        }
        else {
            // Carousel
            const childrenIds = [];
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
    async deletePost(postId) {
        await this.client.delete(`/${postId}`);
        return true;
    }
    async markMessageRead(messageId) {
        // Mark as seen
        await this.client.post(`/${messageId}/seen`);
    }
    async getConversationMessages(conversationId, limit = 50, before) {
        const response = await this.client.get(`/${conversationId}/messages`, {
            params: { fields: 'id,from,message,created_time,attachments', limit },
        });
        return response.data.data?.map((msg) => ({
            id: msg.id,
            conversationId,
            from: { id: msg.from.id, username: msg.from.username, displayName: msg.from.username },
            to: [],
            content: msg.message,
            sentAt: new Date(msg.created_time),
        })) || [];
    }
    async searchMessages(query, limit = 20) {
        // Search not available for DMs
        return [];
    }
    async uploadMedia(media) {
        try {
            const mediaResponse = await axios_1.default.get(media.url, { responseType: 'arraybuffer' });
            const mediaBuffer = Buffer.from(mediaResponse.data);
            // Upload to temporary hosting or use direct URL
            // For Instagram Graph API, we need a publicly accessible URL
            // In production, upload to your own CDN/S3 first
            return media.url;
        }
        catch (error) {
            moduleLogger.error({ error, mediaUrl: media.url }, 'Media upload failed');
            return null;
        }
    }
}
exports.InstagramPlatform = InstagramPlatform;
const base_2 = require("./base");
(0, base_2.registerPlatform)(new InstagramPlatform());
