import { z } from 'zod';
import dotenv from 'dotenv';
import { ServerConfigSchema, type ServerConfig } from '@andrion/shared/types';

dotenv.config();

// Validate and parse environment variables
const EnvSchema = z.object({
  // Server
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default('0.0.0.0'),
  WS_PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Database
  DATABASE_URL: z.string().default('sqlite:./data/andrion.db'),
  REDIS_URL: z.string().optional(),

  // JWT
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // Encryption
  ENCRYPTION_KEY: z.string().length(32),

  // Ollama
  OLLAMA_HOST: z.string().url().default('http://localhost:11434'),
  DEFAULT_MODEL: z.string().default('llama3.1:8b'),
  OLLAMA_TIMEOUT: z.coerce.number().default(120000),

  // Agora
  AGORA_APP_ID: z.string(),
  AGORA_APP_CERTIFICATE: z.string(),
  AGORA_REGION: z.string().optional(),
  AGORA_ENCRYPTION_MODE: z.enum(['aes-128-xts', 'aes-256-xts', 'none']).optional(),
  AGORA_ENCRYPTION_KEY: z.string().optional(),

  // Social Media - Twitter/X
  TWITTER_CLIENT_ID: z.string().optional(),
  TWITTER_CLIENT_SECRET: z.string().optional(),
  TWITTER_REDIRECT_URI: z.string().url().optional(),

  // Social Media - Instagram
  INSTAGRAM_APP_ID: z.string().optional(),
  INSTAGRAM_APP_SECRET: z.string().optional(),
  INSTAGRAM_REDIRECT_URI: z.string().url().optional(),

  // Social Media - LinkedIn
  LINKEDIN_CLIENT_ID: z.string().optional(),
  LINKEDIN_CLIENT_SECRET: z.string().optional(),
  LINKEDIN_REDIRECT_URI: z.string().url().optional(),

  // Social Media - Facebook
  FACEBOOK_APP_ID: z.string().optional(),
  FACEBOOK_APP_SECRET: z.string().optional(),
  FACEBOOK_REDIRECT_URI: z.string().url().optional(),

  // Social Media - Discord
  DISCORD_CLIENT_ID: z.string().optional(),
  DISCORD_CLIENT_SECRET: z.string().optional(),
  DISCORD_REDIRECT_URI: z.string().url().optional(),
  DISCORD_BOT_TOKEN: z.string().optional(),

  // Social Media - Telegram
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_WEBHOOK_URL: z.string().url().optional(),

  // Social Media - WhatsApp
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().optional(),
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: z.string().optional(),

  // Social Media - Reddit
  REDDIT_CLIENT_ID: z.string().optional(),
  REDDIT_CLIENT_SECRET: z.string().optional(),
  REDDIT_REDIRECT_URI: z.string().url().optional(),

  // Social Media - YouTube
  YOUTUBE_CLIENT_ID: z.string().optional(),
  YOUTUBE_CLIENT_SECRET: z.string().optional(),
  YOUTUBE_REDIRECT_URI: z.string().url().optional(),
  YOUTUBE_API_KEY: z.string().optional(),

  // Social Media - TikTok
  TIKTOK_CLIENT_KEY: z.string().optional(),
  TIKTOK_CLIENT_SECRET: z.string().optional(),
  TIKTOK_REDIRECT_URI: z.string().url().optional(),

  // Logging
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LOG_FILE: z.string().optional(),
});

const env = EnvSchema.parse(process.env);

function buildConfig(): ServerConfig {
  return {
    port: env.PORT,
    host: env.HOST,
    wsPort: env.WS_PORT,
    database: {
      type: env.DATABASE_URL.startsWith('postgres') ? 'postgres' : 'sqlite',
      url: env.DATABASE_URL,
    },
    redis: env.REDIS_URL ? { url: env.REDIS_URL } : undefined,
    jwt: {
      secret: env.JWT_SECRET,
      expiresIn: env.JWT_EXPIRES_IN,
    },
    encryption: {
      key: env.ENCRYPTION_KEY,
    },
    ollama: {
      host: env.OLLAMA_HOST,
      defaultModel: env.DEFAULT_MODEL,
      timeout: env.OLLAMA_TIMEOUT,
    },
    agora: {
      appId: env.AGORA_APP_ID,
      appCertificate: env.AGORA_APP_CERTIFICATE,
      region: env.AGORA_REGION,
      encryptionMode: env.AGORA_ENCRYPTION_MODE,
      encryptionKey: env.AGORA_ENCRYPTION_KEY,
    },
    social: {
      twitter: env.TWITTER_CLIENT_ID && env.TWITTER_CLIENT_SECRET && env.TWITTER_REDIRECT_URI
        ? {
            clientId: env.TWITTER_CLIENT_ID,
            clientSecret: env.TWITTER_CLIENT_SECRET,
            redirectUri: env.TWITTER_REDIRECT_URI,
          }
        : undefined,
      instagram: env.INSTAGRAM_APP_ID && env.INSTAGRAM_APP_SECRET && env.INSTAGRAM_REDIRECT_URI
        ? {
            appId: env.INSTAGRAM_APP_ID,
            appSecret: env.INSTAGRAM_APP_SECRET,
            redirectUri: env.INSTAGRAM_REDIRECT_URI,
          }
        : undefined,
      linkedin: env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET && env.LINKEDIN_REDIRECT_URI
        ? {
            clientId: env.LINKEDIN_CLIENT_ID,
            clientSecret: env.LINKEDIN_CLIENT_SECRET,
            redirectUri: env.LINKEDIN_REDIRECT_URI,
          }
        : undefined,
      facebook: env.FACEBOOK_APP_ID && env.FACEBOOK_APP_SECRET && env.FACEBOOK_REDIRECT_URI
        ? {
            appId: env.FACEBOOK_APP_ID,
            appSecret: env.FACEBOOK_APP_SECRET,
            redirectUri: env.FACEBOOK_REDIRECT_URI,
          }
        : undefined,
      discord: env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET && env.DISCORD_REDIRECT_URI
        ? {
            clientId: env.DISCORD_CLIENT_ID,
            clientSecret: env.DISCORD_CLIENT_SECRET,
            redirectUri: env.DISCORD_REDIRECT_URI,
            botToken: env.DISCORD_BOT_TOKEN,
          }
        : undefined,
      telegram: env.TELEGRAM_BOT_TOKEN
        ? {
            botToken: env.TELEGRAM_BOT_TOKEN,
            webhookUrl: env.TELEGRAM_WEBHOOK_URL,
          }
        : undefined,
      whatsapp: env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_ACCESS_TOKEN && env.WHATSAPP_WEBHOOK_VERIFY_TOKEN
        ? {
            phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID,
            accessToken: env.WHATSAPP_ACCESS_TOKEN,
            webhookVerifyToken: env.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
          }
        : undefined,
      reddit: env.REDDIT_CLIENT_ID && env.REDDIT_CLIENT_SECRET && env.REDDIT_REDIRECT_URI
        ? {
            clientId: env.REDDIT_CLIENT_ID,
            clientSecret: env.REDDIT_CLIENT_SECRET,
            redirectUri: env.REDDIT_REDIRECT_URI,
          }
        : undefined,
      youtube: env.YOUTUBE_CLIENT_ID && env.YOUTUBE_CLIENT_SECRET && env.YOUTUBE_REDIRECT_URI
        ? {
            clientId: env.YOUTUBE_CLIENT_ID,
            clientSecret: env.YOUTUBE_CLIENT_SECRET,
            redirectUri: env.YOUTUBE_REDIRECT_URI,
            apiKey: env.YOUTUBE_API_KEY,
          }
        : undefined,
      tiktok: env.TIKTOK_CLIENT_KEY && env.TIKTOK_CLIENT_SECRET && env.TIKTOK_REDIRECT_URI
        ? {
            clientKey: env.TIKTOK_CLIENT_KEY,
            clientSecret: env.TIKTOK_CLIENT_SECRET,
            redirectUri: env.TIKTOK_REDIRECT_URI,
          }
        : undefined,
    },
    logging: {
      level: env.LOG_LEVEL,
      file: env.LOG_FILE,
    },
  };
}

export const config = buildConfig();

// Validate config at startup
ServerConfigSchema.parse(config);

export type Config = ServerConfig;