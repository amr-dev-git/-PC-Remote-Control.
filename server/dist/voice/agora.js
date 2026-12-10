"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgoraService = void 0;
exports.getAgoraService = getAgoraService;
exports.initializeAgora = initializeAgora;
const agora_access_token_1 = require("agora-access-token");
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
const database_1 = require("../core/database");
const types_1 = require("@andrion/shared/types");
const moduleLogger = logger_1.logger.child({ module: 'voice:agora' });
class AgoraService {
    config;
    activeCalls = new Map();
    constructor() {
        this.config = config_1.config.agora;
    }
    // Generate Agora RTC token
    generateToken(channelName, uid, role = agora_access_token_1.RtcRole.PUBLISHER, expireTimeInSeconds = 3600) {
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;
        const token = agora_access_token_1.RtcTokenBuilder.buildTokenWithUid(this.config.appId, this.config.appCertificate, channelName, uid, role, privilegeExpiredTs);
        return token;
    }
    // Generate token for string UID (username-based)
    generateTokenWithUserAccount(channelName, userAccount, role = agora_access_token_1.RtcRole.PUBLISHER, expireTimeInSeconds = 3600) {
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;
        const token = agora_access_token_1.RtcTokenBuilder.buildTokenWithUserAccount(this.config.appId, this.config.appCertificate, channelName, userAccount, role, privilegeExpiredTs);
        return token;
    }
    // Create a new call record
    async createCall(data) {
        const channelName = `andrion_call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const token = this.generateToken(channelName, data.userId);
        const call = await database_1.prisma.call.create({
            data: {
                userId: data.userId,
                direction: data.direction,
                state: data.direction === 'incoming' ? 'incoming' : 'outgoing',
                remoteUserId: data.remoteUserId,
                remoteUserName: data.remoteUserName,
                remoteAvatarUrl: data.remoteAvatarUrl,
                channelName,
                token,
                metadata: {
                    isVideo: data.isVideo ?? false,
                },
            },
        });
        const callData = types_1.CallSchema.parse(call);
        this.activeCalls.set(call.id, callData);
        moduleLogger.info({ callId: call.id, direction: data.direction }, 'Call created');
        return callData;
    }
    // Accept an incoming call
    async acceptCall(callId, userId) {
        const call = await database_1.prisma.call.findFirst({
            where: { id: callId, userId },
        });
        if (!call) {
            moduleLogger.warn({ callId, userId }, 'Call not found for accept');
            return null;
        }
        if (call.state !== 'incoming' && call.state !== 'outgoing') {
            moduleLogger.warn({ callId, state: call.state }, 'Call not in acceptable state');
            return null;
        }
        const updatedCall = await database_1.prisma.call.update({
            where: { id: callId },
            data: {
                state: 'connecting',
                connectedAt: new Date(),
            },
        });
        const callData = types_1.CallSchema.parse(updatedCall);
        this.activeCalls.set(callId, callData);
        // Generate fresh token for the callee
        const token = this.generateToken(call.channelName, userId);
        moduleLogger.info({ callId }, 'Call accepted');
        return { token, channelName: call.channelName };
    }
    // Reject/decline a call
    async rejectCall(callId, userId, reason = 'declined') {
        const call = await database_1.prisma.call.findFirst({
            where: { id: callId, userId },
        });
        if (!call) {
            return false;
        }
        await database_1.prisma.call.update({
            where: { id: callId },
            data: {
                state: 'ended',
                endedAt: new Date(),
                metadata: {
                    ...call.metadata,
                    rejectionReason: reason,
                },
            },
        });
        this.activeCalls.delete(callId);
        moduleLogger.info({ callId, reason }, 'Call rejected');
        return true;
    }
    // End an active call
    async endCall(callId, userId) {
        const call = await database_1.prisma.call.findFirst({
            where: { id: callId, userId },
        });
        if (!call) {
            return false;
        }
        const duration = call.connectedAt
            ? Math.floor((Date.now() - call.connectedAt.getTime()) / 1000)
            : 0;
        await database_1.prisma.call.update({
            where: { id: callId },
            data: {
                state: 'ended',
                endedAt: new Date(),
                duration,
            },
        });
        this.activeCalls.delete(callId);
        moduleLogger.info({ callId, duration }, 'Call ended');
        return true;
    }
    // Update call state
    async updateCallState(callId, state, metadata) {
        const call = await database_1.prisma.call.findUnique({ where: { id: callId } });
        if (!call)
            return null;
        const updateData = { state };
        if (state === 'connected' && !call.connectedAt) {
            updateData.connectedAt = new Date();
        }
        if (state === 'ended' && !call.endedAt) {
            updateData.endedAt = new Date();
            if (call.connectedAt) {
                updateData.duration = Math.floor((Date.now() - call.connectedAt.getTime()) / 1000);
            }
        }
        if (metadata) {
            updateData.metadata = { ...call.metadata, ...metadata };
        }
        const updatedCall = await database_1.prisma.call.update({
            where: { id: callId },
            data: updateData,
        });
        const callData = types_1.CallSchema.parse(updatedCall);
        this.activeCalls.set(callId, callData);
        return callData;
    }
    // Get call by ID
    async getCall(callId) {
        // Check memory first
        const cached = this.activeCalls.get(callId);
        if (cached)
            return cached;
        // Fallback to database
        const call = await database_1.prisma.call.findUnique({ where: { id: callId } });
        if (call) {
            const callData = types_1.CallSchema.parse(call);
            this.activeCalls.set(callId, callData);
            return callData;
        }
        return null;
    }
    // Get active calls for user
    async getActiveCalls(userId) {
        const calls = await database_1.prisma.call.findMany({
            where: {
                userId,
                state: { in: ['incoming', 'outgoing', 'connecting', 'connected', 'hold'] },
            },
            orderBy: { startedAt: 'desc' },
        });
        return calls.map(c => types_1.CallSchema.parse(c));
    }
    // Get call history
    async getCallHistory(userId, limit = 50, offset = 0) {
        const calls = await database_1.prisma.call.findMany({
            where: { userId },
            orderBy: { startedAt: 'desc' },
            take: limit,
            skip: offset,
        });
        return calls.map(c => types_1.CallSchema.parse(c));
    }
    // Handle incoming call from Agora (webhook or signaling)
    async handleIncomingCall(data) {
        const call = await this.createCall({
            userId: data.calleeId,
            direction: 'incoming',
            remoteUserId: data.callerId,
            remoteUserName: data.callerName,
            remoteAvatarUrl: data.callerAvatarUrl,
            isVideo: data.isVideo,
        });
        moduleLogger.info({ callId: call.id, calleeId: data.calleeId }, 'Incoming call created');
        return call;
    }
    // Clean up stale active calls (call periodically)
    async cleanupStaleCalls(maxAgeMinutes = 30) {
        const cutoffTime = new Date(Date.now() - maxAgeMinutes * 60 * 1000);
        const staleCalls = await database_1.prisma.call.findMany({
            where: {
                state: { in: ['incoming', 'outgoing', 'connecting', 'connected', 'hold'] },
                startedAt: { lt: cutoffTime },
            },
        });
        let cleaned = 0;
        for (const call of staleCalls) {
            await database_1.prisma.call.update({
                where: { id: call.id },
                data: {
                    state: 'failed',
                    endedAt: new Date(),
                    metadata: {
                        ...call.metadata,
                        cleanupReason: 'stale_call_timeout',
                    },
                },
            });
            this.activeCalls.delete(call.id);
            cleaned++;
        }
        if (cleaned > 0) {
            moduleLogger.info({ cleaned }, 'Cleaned up stale calls');
        }
        return cleaned;
    }
    // Get Agora configuration for client
    getClientConfig() {
        return {
            appId: this.config.appId,
            region: this.config.region,
            encryptionMode: this.config.encryptionMode,
            encryptionKey: this.config.encryptionKey,
        };
    }
}
exports.AgoraService = AgoraService;
// Singleton
let agoraService = null;
function getAgoraService() {
    if (!agoraService) {
        agoraService = new AgoraService();
    }
    return agoraService;
}
function initializeAgora() {
    return getAgoraService();
}
