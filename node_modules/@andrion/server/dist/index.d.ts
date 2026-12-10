import { Server as SocketIOServer } from 'socket.io';
import { WSMessage } from '@andrion/shared/protocols/websocket';
declare const app: import("express-serve-static-core").Express;
declare const httpServer: import("http").Server<typeof import("http").IncomingMessage, typeof import("http").ServerResponse>;
declare const io: SocketIOServer<import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, any>;
export declare function broadcastToUser(userId: string, message: WSMessage): void;
export declare function broadcastToDevice(deviceId: string, message: WSMessage): void;
export declare function broadcastCallIncoming(userId: string, call: any, token: string, channelName: string): void;
export declare function broadcastCallStateChange(userId: string, callId: string, state: any): void;
export declare function broadcastSocialMessage(userId: string, message: any): void;
export declare function broadcastSocialConversation(userId: string, conversation: any): void;
export declare function broadcastSocialNotification(userId: string, notification: any): void;
export declare function broadcastNotification(userId: string, notification: any): void;
export { app, httpServer, io, broadcastToUser, broadcastToDevice };
//# sourceMappingURL=index.d.ts.map