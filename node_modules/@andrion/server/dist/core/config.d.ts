import { type ServerConfig } from '@andrion/shared/types';
export declare const config: {
    port: number;
    host: string;
    wsPort: number;
    database: {
        type: "sqlite" | "postgres";
        url: string;
    };
    jwt: {
        secret: string;
        expiresIn: string;
    };
    encryption: {
        key: string;
    };
    ollama: {
        host: string;
        defaultModel: string;
        timeout: number;
    };
    agora: {
        appId: string;
        appCertificate: string;
        region?: string | undefined;
        encryptionMode?: "none" | "aes-128-xts" | "aes-256-xts" | undefined;
        encryptionKey?: string | undefined;
    };
    social: {
        twitter?: {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        } | undefined;
        instagram?: {
            appId: string;
            redirectUri: string;
            appSecret: string;
        } | undefined;
        linkedin?: {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        } | undefined;
        facebook?: {
            appId: string;
            redirectUri: string;
            appSecret: string;
        } | undefined;
        discord?: {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
            botToken?: string | undefined;
        } | undefined;
        telegram?: {
            botToken: string;
            webhookUrl?: string | undefined;
        } | undefined;
        whatsapp?: {
            accessToken: string;
            phoneNumberId: string;
            webhookVerifyToken: string;
        } | undefined;
        reddit?: {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        } | undefined;
        youtube?: {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
            apiKey?: string | undefined;
        } | undefined;
        tiktok?: {
            clientSecret: string;
            redirectUri: string;
            clientKey: string;
        } | undefined;
    };
    logging: {
        level: "error" | "debug" | "info" | "warn";
        file?: string | undefined;
    };
    redis?: {
        url?: string | undefined;
    } | undefined;
};
export type Config = ServerConfig;
//# sourceMappingURL=config.d.ts.map