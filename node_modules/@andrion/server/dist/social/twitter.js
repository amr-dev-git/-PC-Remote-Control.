"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwitterPlatform = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
const moduleLogger = logger_1.logger.child({ module: 'social:twitter' });
class TwitterPlatform extends base_1.BaseSocialPlatform {
    client;
    userClient;
    constructor() {
        const platformConfig = {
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
        this.client = axios_1.default.create({
            baseURL: 'https://api.twitter.com/2',
            timeout: 30000,
        });
        this.userClient = axios_1.default.create({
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
    async authenticate(authCode, redirectUri) {
        const twitterConfig = config_1.config.social.twitter;
        if (!twitterConfig)
            throw new Error('Twitter not configured');
        const params = new URLSearchParams({
            grant_type: 'authorization_code',
            code: authCode,
            redirect_uri: redirectUri,
            code_verifier: 'challenge', // PKCE - in production, store and verify
        });
        const response = await axios_1.default.post('https://api.twitter.com/2/oauth2/token', params, {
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
    async refreshAccessToken() {
        const twitterConfig = config_1.config.social.twitter;
        const refreshToken = this.getRefreshToken();
        if (!twitterConfig || !refreshToken) {
            throw new Error('Twitter not configured or no refresh token');
        }
        const params = new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
        });
        const response = await axios_1.default.post('https://api.twitter.com/2/oauth2/token', params, {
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
    async getCurrentUser() {
        const response = await this.client.get('/users/me', {
            params: {
                'user.fields': 'profile_image_url,verified,public_metrics',
            },
        });
        const user = response.data.data;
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
    async syncMessages(since) {
        if (!this.account)
            throw new Error('No account set');
        const result = { messages: 0, conversations: 0, notifications: 0, errors: [] };
        try {
            // Get DM conversations
            const dmResponse = await this.userClient.get('/direct_messages/events/list.json', {
                params: {
                    count: 50,
                },
            });
            const events = dmResponse.data.events || [];
            const userCache = new Map();
            // Fetch users for DMs
            const userIds = new Set();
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
                usersResponse.data.data?.forEach((u) => {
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
                if (!sender || !recipient)
                    continue;
                const conversationId = [msg.sender_id, msg.target.recipient_id].sort().join('_');
                const sentAt = new Date(parseInt(event.created_timestamp));
                if (since && sentAt <= since)
                    continue;
                // Get or create conversation
                let conversation = await this.getOrCreateConversation(conversationId, [sender, recipient]);
                const platformMessage = {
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
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            result.errors.push(`Messages sync: ${message}`);
            moduleLogger.error({ error: message }, 'Twitter messages sync failed');
        }
        return result;
    }
    async syncConversations() {
        // Conversations are synced with messages
        return { messages: 0, conversations: 0, notifications: 0, errors: [] };
    }
    async syncNotifications(since) {
        // Twitter notifications require premium API
        return { messages: 0, conversations: 0, notifications: 0, errors: ['Notifications require Twitter Premium API'] };
    }
    async sendMessage(conversationId, content, media) {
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
        const event = response.data.event;
        const sender = await this.getCurrentUserSync();
        const sentAt = new Date(parseInt(event.created_timestamp));
        return {
            id: event.id,
            conversationId,
            from: sender,
            to: [{ id: recipientId, username: '', displayName: '' }],
            content,
            sentAt,
        };
    }
    async createPost(post) {
        const mediaIds = [];
        // Upload media if provided
        if (post.media && post.media.length > 0) {
            for (const media of post.media) {
                const mediaId = await this.uploadMedia(media);
                if (mediaId)
                    mediaIds.push(mediaId);
            }
        }
        const payload = { text: post.content };
        if (mediaIds.length > 0) {
            payload.media = { media_ids: mediaIds };
        }
        if (post.scheduledAt) {
            // Twitter doesn't support native scheduling via API v2
            // Would need to queue and post at scheduled time
            payload.scheduled_at = post.scheduledAt.toISOString();
        }
        const response = await this.client.post('/tweets', payload);
        const tweet = response.data.data;
        return {
            id: tweet.id,
            content: tweet.text,
            media: post.media,
        };
    }
    async deletePost(postId) {
        await this.client.delete(`/tweets/${postId}`);
        return true;
    }
    async markMessageRead(messageId) {
        // Mark DM as read - requires specific endpoint
        await this.userClient.post('/direct_messages/indicate_typing.json', {
            recipient_id: messageId, // This is a placeholder
        });
    }
    async getConversationMessages(conversationId, limit = 50, before) {
        const response = await this.userClient.get('/direct_messages/events/list.json', {
            params: { count: limit },
        });
        const events = response.data.events || [];
        const messages = [];
        for (const event of events) {
            const msg = event.message_create;
            const sentAt = new Date(parseInt(event.created_timestamp));
            if (before && sentAt >= before)
                continue;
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
    async searchMessages(query, limit = 20) {
        // Search tweets (not DMs) - DMs search not available via API
        const response = await this.client.get('/tweets/search/recent', {
            params: {
                query,
                max_results: limit,
                'tweet.fields': 'author_id,conversation_id,created_at',
                expansions: 'author_id',
            },
        });
        const tweets = response.data.data || [];
        const users = new Map();
        response.data.includes?.users?.forEach((u) => {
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
    async getOrCreateConversation(conversationId, participants) {
        return {
            id: conversationId,
            participants,
            lastMessageAt: new Date(),
        };
    }
    async uploadMedia(media) {
        try {
            // Download media first
            const mediaResponse = await axios_1.default.get(media.url, { responseType: 'arraybuffer' });
            const mediaBuffer = Buffer.from(mediaResponse.data);
            // Upload to Twitter
            const formData = new FormData();
            const blob = new Blob([mediaBuffer], { type: media.mimeType });
            formData.append('media', blob, 'media');
            const response = await this.userClient.post('/media/upload.json', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data.media_id_string;
        }
        catch (error) {
            moduleLogger.error({ error, mediaUrl: media.url }, 'Media upload failed');
            return null;
        }
    }
    getCurrentUserSync() {
        // This is a synchronous helper - in practice, cache the user
        return null;
    }
}
exports.TwitterPlatform = TwitterPlatform;
// Register the platform
const base_2 = require("./base");
(0, base_2.registerPlatform)(new TwitterPlatform());
