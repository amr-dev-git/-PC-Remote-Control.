import { RtcTokenBuilder, RtcRole } from 'agora-access-token';
import { config } from '../core/config';
import { logger } from '../core/logger';
import { prisma } from '../core/database';
import {
  Call,
  CallState,
  CallDirection,
  AgoraConfig,
  CallSchema,
} from '@andrion/shared/types';

const moduleLogger = logger.child({ module: 'voice:agora' });

export class AgoraService {
  private config: AgoraConfig;
  private activeCalls: Map<string, Call> = new Map();

  constructor() {
    this.config = config.agora;
  }

  // Generate Agora RTC token
  generateToken(channelName: string, uid: number | string, role: RtcRole = RtcRole.PUBLISHER, expireTimeInSeconds: number = 3600): string {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(
      this.config.appId,
      this.config.appCertificate,
      channelName,
      uid,
      role,
      privilegeExpiredTs
    );

    return token;
  }

  // Generate token for string UID (username-based)
  generateTokenWithUserAccount(channelName: string, userAccount: string, role: RtcRole = RtcRole.PUBLISHER, expireTimeInSeconds: number = 3600): string {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUserAccount(
      this.config.appId,
      this.config.appCertificate,
      channelName,
      userAccount,
      role,
      privilegeExpiredTs
    );

    return token;
  }

  // Create a new call record
  async createCall(data: {
    userId: string;
    direction: CallDirection;
    remoteUserId?: string;
    remoteUserName?: string;
    remoteAvatarUrl?: string;
    isVideo?: boolean;
  }): Promise<Call> {
    const channelName = `andrion_call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const token = this.generateToken(channelName, data.userId);

    const call = await prisma.call.create({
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

    const callData = CallSchema.parse(call);
    this.activeCalls.set(call.id, callData);

    moduleLogger.info({ callId: call.id, direction: data.direction }, 'Call created');
    return callData;
  }

  // Accept an incoming call
  async acceptCall(callId: string, userId: string): Promise<{ token: string; channelName: string } | null> {
    const call = await prisma.call.findFirst({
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

    const updatedCall = await prisma.call.update({
      where: { id: callId },
      data: {
        state: 'connecting',
        connectedAt: new Date(),
      },
    });

    const callData = CallSchema.parse(updatedCall);
    this.activeCalls.set(callId, callData);

    // Generate fresh token for the callee
    const token = this.generateToken(call.channelName, userId);

    moduleLogger.info({ callId }, 'Call accepted');
    return { token, channelName: call.channelName };
  }

  // Reject/decline a call
  async rejectCall(callId: string, userId: string, reason: 'busy' | 'declined' | 'missed' = 'declined'): Promise<boolean> {
    const call = await prisma.call.findFirst({
      where: { id: callId, userId },
    });

    if (!call) {
      return false;
    }

    await prisma.call.update({
      where: { id: callId },
      data: {
        state: 'ended',
        endedAt: new Date(),
        metadata: {
          ...(call.metadata as object),
          rejectionReason: reason,
        },
      },
    });

    this.activeCalls.delete(callId);
    moduleLogger.info({ callId, reason }, 'Call rejected');
    return true;
  }

  // End an active call
  async endCall(callId: string, userId: string): Promise<boolean> {
    const call = await prisma.call.findFirst({
      where: { id: callId, userId },
    });

    if (!call) {
      return false;
    }

    const duration = call.connectedAt
      ? Math.floor((Date.now() - call.connectedAt.getTime()) / 1000)
      : 0;

    await prisma.call.update({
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
  async updateCallState(callId: string, state: CallState, metadata?: Record<string, unknown>): Promise<Call | null> {
    const call = await prisma.call.findUnique({ where: { id: callId } });
    if (!call) return null;

    const updateData: Record<string, unknown> = { state };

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
      updateData.metadata = { ...(call.metadata as object), ...metadata };
    }

    const updatedCall = await prisma.call.update({
      where: { id: callId },
      data: updateData,
    });

    const callData = CallSchema.parse(updatedCall);
    this.activeCalls.set(callId, callData);

    return callData;
  }

  // Get call by ID
  async getCall(callId: string): Promise<Call | null> {
    // Check memory first
    const cached = this.activeCalls.get(callId);
    if (cached) return cached;

    // Fallback to database
    const call = await prisma.call.findUnique({ where: { id: callId } });
    if (call) {
      const callData = CallSchema.parse(call);
      this.activeCalls.set(callId, callData);
      return callData;
    }

    return null;
  }

  // Get active calls for user
  async getActiveCalls(userId: string): Promise<Call[]> {
    const calls = await prisma.call.findMany({
      where: {
        userId,
        state: { in: ['incoming', 'outgoing', 'connecting', 'connected', 'hold'] },
      },
      orderBy: { startedAt: 'desc' },
    });

    return calls.map(c => CallSchema.parse(c));
  }

  // Get call history
  async getCallHistory(userId: string, limit: number = 50, offset: number = 0): Promise<Call[]> {
    const calls = await prisma.call.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return calls.map(c => CallSchema.parse(c));
  }

  // Handle incoming call from Agora (webhook or signaling)
  async handleIncomingCall(data: {
    callerId: string;
    callerName: string;
    callerAvatarUrl?: string;
    calleeId: string;
    channelName: string;
    isVideo?: boolean;
  }): Promise<Call> {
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
  async cleanupStaleCalls(maxAgeMinutes: number = 30): Promise<number> {
    const cutoffTime = new Date(Date.now() - maxAgeMinutes * 60 * 1000);

    const staleCalls = await prisma.call.findMany({
      where: {
        state: { in: ['incoming', 'outgoing', 'connecting', 'connected', 'hold'] },
        startedAt: { lt: cutoffTime },
      },
    });

    let cleaned = 0;
    for (const call of staleCalls) {
      await prisma.call.update({
        where: { id: call.id },
        data: {
          state: 'failed',
          endedAt: new Date(),
          metadata: {
            ...(call.metadata as object),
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
  getClientConfig(): Pick<AgoraConfig, 'appId' | 'region' | 'encryptionMode' | 'encryptionKey'> {
    return {
      appId: this.config.appId,
      region: this.config.region,
      encryptionMode: this.config.encryptionMode,
      encryptionKey: this.config.encryptionKey,
    };
  }
}

// Singleton
let agoraService: AgoraService | null = null;

export function getAgoraService(): AgoraService {
  if (!agoraService) {
    agoraService = new AgoraService();
  }
  return agoraService;
}

export function initializeAgora(): AgoraService {
  return getAgoraService();
}