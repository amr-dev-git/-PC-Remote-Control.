import { Call, CallState, CallDirection, AgoraConfig } from '@andrion/shared/types';
export declare class AgoraService {
    private config;
    private activeCalls;
    constructor();
    generateToken(channelName: string, uid: number | string, role?: RtcRole, expireTimeInSeconds?: number): string;
    generateTokenWithUserAccount(channelName: string, userAccount: string, role?: RtcRole, expireTimeInSeconds?: number): string;
    createCall(data: {
        userId: string;
        direction: CallDirection;
        remoteUserId?: string;
        remoteUserName?: string;
        remoteAvatarUrl?: string;
        isVideo?: boolean;
    }): Promise<Call>;
    acceptCall(callId: string, userId: string): Promise<{
        token: string;
        channelName: string;
    } | null>;
    rejectCall(callId: string, userId: string, reason?: 'busy' | 'declined' | 'missed'): Promise<boolean>;
    endCall(callId: string, userId: string): Promise<boolean>;
    updateCallState(callId: string, state: CallState, metadata?: Record<string, unknown>): Promise<Call | null>;
    getCall(callId: string): Promise<Call | null>;
    getActiveCalls(userId: string): Promise<Call[]>;
    getCallHistory(userId: string, limit?: number, offset?: number): Promise<Call[]>;
    handleIncomingCall(data: {
        callerId: string;
        callerName: string;
        callerAvatarUrl?: string;
        calleeId: string;
        channelName: string;
        isVideo?: boolean;
    }): Promise<Call>;
    cleanupStaleCalls(maxAgeMinutes?: number): Promise<number>;
    getClientConfig(): Pick<AgoraConfig, 'appId' | 'region' | 'encryptionMode' | 'encryptionKey'>;
}
export declare function getAgoraService(): AgoraService;
export declare function initializeAgora(): AgoraService;
//# sourceMappingURL=agora.d.ts.map