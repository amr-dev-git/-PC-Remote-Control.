import { z } from 'zod';
export declare const UserProfileSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    avatarUrl: z.ZodOptional<z.ZodString>;
    preferences: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    preferences: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
    avatarUrl?: string | undefined;
}, {
    id: string;
    name: string;
    preferences: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
    avatarUrl?: string | undefined;
}>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export declare const DeviceSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    name: z.ZodString;
    platform: z.ZodEnum<["ios", "android", "web", "windows", "macos", "linux"]>;
    pushToken: z.ZodOptional<z.ZodString>;
    lastActiveAt: z.ZodString;
    capabilities: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    userId: string;
    platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
    lastActiveAt: string;
    capabilities: string[];
    pushToken?: string | undefined;
}, {
    id: string;
    name: string;
    userId: string;
    platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
    lastActiveAt: string;
    capabilities: string[];
    pushToken?: string | undefined;
}>;
export type Device = z.infer<typeof DeviceSchema>;
export declare const LLMModelSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    size: z.ZodString;
    quantization: z.ZodString;
    capabilities: z.ZodArray<z.ZodEnum<["chat", "completion", "tools", "vision", "embedding"]>, "many">;
    contextWindow: z.ZodNumber;
    loaded: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    capabilities: ("chat" | "completion" | "tools" | "vision" | "embedding")[];
    size: string;
    quantization: string;
    contextWindow: number;
    loaded: boolean;
}, {
    id: string;
    name: string;
    capabilities: ("chat" | "completion" | "tools" | "vision" | "embedding")[];
    size: string;
    quantization: string;
    contextWindow: number;
    loaded: boolean;
}>;
export type LLMModel = z.infer<typeof LLMModelSchema>;
export declare const LLMMessageSchema: z.ZodObject<{
    role: z.ZodEnum<["system", "user", "assistant", "tool"]>;
    content: z.ZodString;
    toolCalls: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodLiteral<"function">;
        function: z.ZodObject<{
            name: z.ZodString;
            arguments: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            name: string;
            arguments: string;
        }, {
            name: string;
            arguments: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        function: {
            name: string;
            arguments: string;
        };
        id: string;
        type: "function";
    }, {
        function: {
            name: string;
            arguments: string;
        };
        id: string;
        type: "function";
    }>, "many">>;
    toolCallId: z.ZodOptional<z.ZodString>;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    timestamp: string;
    toolCalls?: {
        function: {
            name: string;
            arguments: string;
        };
        id: string;
        type: "function";
    }[] | undefined;
    toolCallId?: string | undefined;
}, {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    timestamp: string;
    toolCalls?: {
        function: {
            name: string;
            arguments: string;
        };
        id: string;
        type: "function";
    }[] | undefined;
    toolCallId?: string | undefined;
}>;
export type LLMMessage = z.infer<typeof LLMMessageSchema>;
export declare const LLMRequestSchema: z.ZodObject<{
    model: z.ZodString;
    messages: z.ZodArray<z.ZodObject<{
        role: z.ZodEnum<["system", "user", "assistant", "tool"]>;
        content: z.ZodString;
        toolCalls: z.ZodOptional<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodLiteral<"function">;
            function: z.ZodObject<{
                name: z.ZodString;
                arguments: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                name: string;
                arguments: string;
            }, {
                name: string;
                arguments: string;
            }>;
        }, "strip", z.ZodTypeAny, {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }, {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }>, "many">>;
        toolCallId: z.ZodOptional<z.ZodString>;
        timestamp: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }, {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }>, "many">;
    temperature: z.ZodOptional<z.ZodNumber>;
    maxTokens: z.ZodOptional<z.ZodNumber>;
    stream: z.ZodOptional<z.ZodBoolean>;
    tools: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodLiteral<"function">;
        function: z.ZodObject<{
            name: z.ZodString;
            description: z.ZodString;
            parameters: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            description: string;
            parameters: Record<string, unknown>;
        }, {
            name: string;
            description: string;
            parameters: Record<string, unknown>;
        }>;
    }, "strip", z.ZodTypeAny, {
        function: {
            name: string;
            description: string;
            parameters: Record<string, unknown>;
        };
        type: "function";
    }, {
        function: {
            name: string;
            description: string;
            parameters: Record<string, unknown>;
        };
        type: "function";
    }>, "many">>;
    toolChoice: z.ZodOptional<z.ZodUnion<[z.ZodLiteral<"auto">, z.ZodLiteral<"none">, z.ZodObject<{
        type: z.ZodLiteral<"function">;
        function: z.ZodObject<{
            name: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            name: string;
        }, {
            name: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        function: {
            name: string;
        };
        type: "function";
    }, {
        function: {
            name: string;
        };
        type: "function";
    }>]>>;
}, "strip", z.ZodTypeAny, {
    model: string;
    messages: {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }[];
    tools?: {
        function: {
            name: string;
            description: string;
            parameters: Record<string, unknown>;
        };
        type: "function";
    }[] | undefined;
    temperature?: number | undefined;
    maxTokens?: number | undefined;
    stream?: boolean | undefined;
    toolChoice?: "auto" | "none" | {
        function: {
            name: string;
        };
        type: "function";
    } | undefined;
}, {
    model: string;
    messages: {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }[];
    tools?: {
        function: {
            name: string;
            description: string;
            parameters: Record<string, unknown>;
        };
        type: "function";
    }[] | undefined;
    temperature?: number | undefined;
    maxTokens?: number | undefined;
    stream?: boolean | undefined;
    toolChoice?: "auto" | "none" | {
        function: {
            name: string;
        };
        type: "function";
    } | undefined;
}>;
export type LLMRequest = z.infer<typeof LLMRequestSchema>;
export declare const LLMResponseSchema: z.ZodObject<{
    id: z.ZodString;
    model: z.ZodString;
    choices: z.ZodArray<z.ZodObject<{
        index: z.ZodNumber;
        message: z.ZodObject<{
            role: z.ZodEnum<["system", "user", "assistant", "tool"]>;
            content: z.ZodString;
            toolCalls: z.ZodOptional<z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                type: z.ZodLiteral<"function">;
                function: z.ZodObject<{
                    name: z.ZodString;
                    arguments: z.ZodString;
                }, "strip", z.ZodTypeAny, {
                    name: string;
                    arguments: string;
                }, {
                    name: string;
                    arguments: string;
                }>;
            }, "strip", z.ZodTypeAny, {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }, {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }>, "many">>;
            toolCallId: z.ZodOptional<z.ZodString>;
            timestamp: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            role: "system" | "user" | "assistant" | "tool";
            content: string;
            timestamp: string;
            toolCalls?: {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }[] | undefined;
            toolCallId?: string | undefined;
        }, {
            role: "system" | "user" | "assistant" | "tool";
            content: string;
            timestamp: string;
            toolCalls?: {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }[] | undefined;
            toolCallId?: string | undefined;
        }>;
        finishReason: z.ZodEnum<["stop", "length", "tool_calls", "error"]>;
    }, "strip", z.ZodTypeAny, {
        message: {
            role: "system" | "user" | "assistant" | "tool";
            content: string;
            timestamp: string;
            toolCalls?: {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }[] | undefined;
            toolCallId?: string | undefined;
        };
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error";
    }, {
        message: {
            role: "system" | "user" | "assistant" | "tool";
            content: string;
            timestamp: string;
            toolCalls?: {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }[] | undefined;
            toolCallId?: string | undefined;
        };
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error";
    }>, "many">;
    usage: z.ZodOptional<z.ZodObject<{
        promptTokens: z.ZodNumber;
        completionTokens: z.ZodNumber;
        totalTokens: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    }, {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    }>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    model: string;
    choices: {
        message: {
            role: "system" | "user" | "assistant" | "tool";
            content: string;
            timestamp: string;
            toolCalls?: {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }[] | undefined;
            toolCallId?: string | undefined;
        };
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error";
    }[];
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    } | undefined;
}, {
    id: string;
    model: string;
    choices: {
        message: {
            role: "system" | "user" | "assistant" | "tool";
            content: string;
            timestamp: string;
            toolCalls?: {
                function: {
                    name: string;
                    arguments: string;
                };
                id: string;
                type: "function";
            }[] | undefined;
            toolCallId?: string | undefined;
        };
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error";
    }[];
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    } | undefined;
}>;
export type LLMResponse = z.infer<typeof LLMResponseSchema>;
export declare const LLMStreamChunkSchema: z.ZodObject<{
    id: z.ZodString;
    model: z.ZodString;
    choices: z.ZodArray<z.ZodObject<{
        index: z.ZodNumber;
        delta: z.ZodObject<{
            role: z.ZodOptional<z.ZodEnum<["assistant"]>>;
            content: z.ZodOptional<z.ZodString>;
            toolCalls: z.ZodOptional<z.ZodArray<z.ZodObject<{
                index: z.ZodNumber;
                id: z.ZodString;
                type: z.ZodLiteral<"function">;
                function: z.ZodObject<{
                    name: z.ZodOptional<z.ZodString>;
                    arguments: z.ZodOptional<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    name?: string | undefined;
                    arguments?: string | undefined;
                }, {
                    name?: string | undefined;
                    arguments?: string | undefined;
                }>;
            }, "strip", z.ZodTypeAny, {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }, {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }>, "many">>;
        }, "strip", z.ZodTypeAny, {
            role?: "assistant" | undefined;
            content?: string | undefined;
            toolCalls?: {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }[] | undefined;
        }, {
            role?: "assistant" | undefined;
            content?: string | undefined;
            toolCalls?: {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }[] | undefined;
        }>;
        finishReason: z.ZodNullable<z.ZodEnum<["stop", "length", "tool_calls", "error"]>>;
    }, "strip", z.ZodTypeAny, {
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error" | null;
        delta: {
            role?: "assistant" | undefined;
            content?: string | undefined;
            toolCalls?: {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }[] | undefined;
        };
    }, {
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error" | null;
        delta: {
            role?: "assistant" | undefined;
            content?: string | undefined;
            toolCalls?: {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }[] | undefined;
        };
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    model: string;
    choices: {
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error" | null;
        delta: {
            role?: "assistant" | undefined;
            content?: string | undefined;
            toolCalls?: {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }[] | undefined;
        };
    }[];
}, {
    id: string;
    model: string;
    choices: {
        index: number;
        finishReason: "length" | "stop" | "tool_calls" | "error" | null;
        delta: {
            role?: "assistant" | undefined;
            content?: string | undefined;
            toolCalls?: {
                function: {
                    name?: string | undefined;
                    arguments?: string | undefined;
                };
                id: string;
                type: "function";
                index: number;
            }[] | undefined;
        };
    }[];
}>;
export type LLMStreamChunk = z.infer<typeof LLMStreamChunkSchema>;
export declare const CallStateSchema: z.ZodEnum<["idle", "incoming", "outgoing", "connecting", "connected", "hold", "ending", "ended", "failed"]>;
export type CallState = z.infer<typeof CallStateSchema>;
export declare const CallDirectionSchema: z.ZodEnum<["incoming", "outgoing"]>;
export type CallDirection = z.infer<typeof CallDirectionSchema>;
export declare const CallSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    direction: z.ZodEnum<["incoming", "outgoing"]>;
    state: z.ZodEnum<["idle", "incoming", "outgoing", "connecting", "connected", "hold", "ending", "ended", "failed"]>;
    remoteUserId: z.ZodOptional<z.ZodString>;
    remoteUserName: z.ZodOptional<z.ZodString>;
    remoteAvatarUrl: z.ZodOptional<z.ZodString>;
    channelName: z.ZodString;
    token: z.ZodString;
    startedAt: z.ZodString;
    connectedAt: z.ZodOptional<z.ZodString>;
    endedAt: z.ZodOptional<z.ZodString>;
    duration: z.ZodOptional<z.ZodNumber>;
    recordingUrl: z.ZodOptional<z.ZodString>;
    transcript: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    userId: string;
    direction: "incoming" | "outgoing";
    state: "idle" | "incoming" | "outgoing" | "connecting" | "connected" | "hold" | "ending" | "ended" | "failed";
    channelName: string;
    token: string;
    startedAt: string;
    remoteUserId?: string | undefined;
    remoteUserName?: string | undefined;
    remoteAvatarUrl?: string | undefined;
    connectedAt?: string | undefined;
    endedAt?: string | undefined;
    duration?: number | undefined;
    recordingUrl?: string | undefined;
    transcript?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    userId: string;
    direction: "incoming" | "outgoing";
    state: "idle" | "incoming" | "outgoing" | "connecting" | "connected" | "hold" | "ending" | "ended" | "failed";
    channelName: string;
    token: string;
    startedAt: string;
    remoteUserId?: string | undefined;
    remoteUserName?: string | undefined;
    remoteAvatarUrl?: string | undefined;
    connectedAt?: string | undefined;
    endedAt?: string | undefined;
    duration?: number | undefined;
    recordingUrl?: string | undefined;
    transcript?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type Call = z.infer<typeof CallSchema>;
export declare const AgoraConfigSchema: z.ZodObject<{
    appId: z.ZodString;
    appCertificate: z.ZodString;
    region: z.ZodOptional<z.ZodString>;
    encryptionMode: z.ZodOptional<z.ZodEnum<["aes-128-xts", "aes-256-xts", "none"]>>;
    encryptionKey: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    appId: string;
    appCertificate: string;
    region?: string | undefined;
    encryptionMode?: "none" | "aes-128-xts" | "aes-256-xts" | undefined;
    encryptionKey?: string | undefined;
}, {
    appId: string;
    appCertificate: string;
    region?: string | undefined;
    encryptionMode?: "none" | "aes-128-xts" | "aes-256-xts" | undefined;
    encryptionKey?: string | undefined;
}>;
export type AgoraConfig = z.infer<typeof AgoraConfigSchema>;
export declare const VoiceActivitySchema: z.ZodObject<{
    userId: z.ZodString;
    callId: z.ZodString;
    isSpeaking: z.ZodBoolean;
    volume: z.ZodNumber;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    userId: string;
    timestamp: string;
    callId: string;
    isSpeaking: boolean;
    volume: number;
}, {
    userId: string;
    timestamp: string;
    callId: string;
    isSpeaking: boolean;
    volume: number;
}>;
export type VoiceActivity = z.infer<typeof VoiceActivitySchema>;
export declare const WakeWordEventSchema: z.ZodObject<{
    userId: z.ZodString;
    deviceId: z.ZodString;
    confidence: z.ZodNumber;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    userId: string;
    timestamp: string;
    deviceId: string;
    confidence: number;
}, {
    userId: string;
    timestamp: string;
    deviceId: string;
    confidence: number;
}>;
export type WakeWordEvent = z.infer<typeof WakeWordEventSchema>;
export declare const SocialPlatformSchema: z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>;
export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;
export declare const SocialAccountSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    platform: z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>;
    platformUserId: z.ZodString;
    username: z.ZodString;
    displayName: z.ZodString;
    avatarUrl: z.ZodOptional<z.ZodString>;
    accessToken: z.ZodString;
    refreshToken: z.ZodOptional<z.ZodString>;
    tokenExpiresAt: z.ZodOptional<z.ZodString>;
    scopes: z.ZodArray<z.ZodString, "many">;
    isActive: z.ZodBoolean;
    connectedAt: z.ZodString;
    lastSyncedAt: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    userId: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    connectedAt: string;
    platformUserId: string;
    username: string;
    displayName: string;
    accessToken: string;
    scopes: string[];
    isActive: boolean;
    avatarUrl?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
    refreshToken?: string | undefined;
    tokenExpiresAt?: string | undefined;
    lastSyncedAt?: string | undefined;
}, {
    id: string;
    userId: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    connectedAt: string;
    platformUserId: string;
    username: string;
    displayName: string;
    accessToken: string;
    scopes: string[];
    isActive: boolean;
    avatarUrl?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
    refreshToken?: string | undefined;
    tokenExpiresAt?: string | undefined;
    lastSyncedAt?: string | undefined;
}>;
export type SocialAccount = z.infer<typeof SocialAccountSchema>;
export declare const SocialMessageSchema: z.ZodObject<{
    id: z.ZodString;
    accountId: z.ZodString;
    platform: z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>;
    platformMessageId: z.ZodString;
    conversationId: z.ZodString;
    direction: z.ZodEnum<["inbound", "outbound"]>;
    from: z.ZodObject<{
        id: z.ZodString;
        username: z.ZodString;
        displayName: z.ZodString;
        avatarUrl: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    }, {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    }>;
    to: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        username: z.ZodString;
        displayName: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        username: string;
        displayName: string;
    }, {
        id: string;
        username: string;
        displayName: string;
    }>, "many">;
    content: z.ZodString;
    media: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<["image", "video", "audio", "document"]>;
        url: z.ZodString;
        thumbnailUrl: z.ZodOptional<z.ZodString>;
        mimeType: z.ZodString;
        size: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        type: "image" | "video" | "audio" | "document";
        size: number;
        url: string;
        mimeType: string;
        thumbnailUrl?: string | undefined;
    }, {
        type: "image" | "video" | "audio" | "document";
        size: number;
        url: string;
        mimeType: string;
        thumbnailUrl?: string | undefined;
    }>, "many">>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    sentAt: z.ZodString;
    receivedAt: z.ZodOptional<z.ZodString>;
    readAt: z.ZodOptional<z.ZodString>;
    isRead: z.ZodBoolean;
    isArchived: z.ZodBoolean;
    aiDraft: z.ZodOptional<z.ZodString>;
    aiDraftApproved: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    content: string;
    direction: "inbound" | "outbound";
    accountId: string;
    platformMessageId: string;
    conversationId: string;
    from: {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    };
    to: {
        id: string;
        username: string;
        displayName: string;
    }[];
    sentAt: string;
    isRead: boolean;
    isArchived: boolean;
    metadata?: Record<string, unknown> | undefined;
    media?: {
        type: "image" | "video" | "audio" | "document";
        size: number;
        url: string;
        mimeType: string;
        thumbnailUrl?: string | undefined;
    }[] | undefined;
    receivedAt?: string | undefined;
    readAt?: string | undefined;
    aiDraft?: string | undefined;
    aiDraftApproved?: boolean | undefined;
}, {
    id: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    content: string;
    direction: "inbound" | "outbound";
    accountId: string;
    platformMessageId: string;
    conversationId: string;
    from: {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    };
    to: {
        id: string;
        username: string;
        displayName: string;
    }[];
    sentAt: string;
    isRead: boolean;
    isArchived: boolean;
    metadata?: Record<string, unknown> | undefined;
    media?: {
        type: "image" | "video" | "audio" | "document";
        size: number;
        url: string;
        mimeType: string;
        thumbnailUrl?: string | undefined;
    }[] | undefined;
    receivedAt?: string | undefined;
    readAt?: string | undefined;
    aiDraft?: string | undefined;
    aiDraftApproved?: boolean | undefined;
}>;
export type SocialMessage = z.infer<typeof SocialMessageSchema>;
export declare const SocialConversationSchema: z.ZodObject<{
    id: z.ZodString;
    accountId: z.ZodString;
    platform: z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>;
    platformConversationId: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    participants: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        username: z.ZodString;
        displayName: z.ZodString;
        avatarUrl: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    }, {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    }>, "many">;
    lastMessageAt: z.ZodString;
    unreadCount: z.ZodNumber;
    isPinned: z.ZodBoolean;
    isArchived: z.ZodBoolean;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    accountId: string;
    isArchived: boolean;
    platformConversationId: string;
    participants: {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    }[];
    lastMessageAt: string;
    unreadCount: number;
    isPinned: boolean;
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
}, {
    id: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    accountId: string;
    isArchived: boolean;
    platformConversationId: string;
    participants: {
        id: string;
        username: string;
        displayName: string;
        avatarUrl?: string | undefined;
    }[];
    lastMessageAt: string;
    unreadCount: number;
    isPinned: boolean;
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
}>;
export type SocialConversation = z.infer<typeof SocialConversationSchema>;
export declare const SocialPostSchema: z.ZodObject<{
    id: z.ZodString;
    accountId: z.ZodString;
    platform: z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>;
    platformPostId: z.ZodOptional<z.ZodString>;
    content: z.ZodString;
    media: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<["image", "video", "carousel"]>;
        url: z.ZodString;
        thumbnailUrl: z.ZodOptional<z.ZodString>;
        altText: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: "image" | "video" | "carousel";
        url: string;
        thumbnailUrl?: string | undefined;
        altText?: string | undefined;
    }, {
        type: "image" | "video" | "carousel";
        url: string;
        thumbnailUrl?: string | undefined;
        altText?: string | undefined;
    }>, "many">>;
    status: z.ZodEnum<["draft", "scheduled", "publishing", "published", "failed"]>;
    scheduledAt: z.ZodOptional<z.ZodString>;
    publishedAt: z.ZodOptional<z.ZodString>;
    metrics: z.ZodOptional<z.ZodObject<{
        likes: z.ZodNumber;
        comments: z.ZodNumber;
        shares: z.ZodNumber;
        views: z.ZodNumber;
        engagementRate: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        likes: number;
        comments: number;
        shares: number;
        views: number;
        engagementRate: number;
    }, {
        likes: number;
        comments: number;
        shares: number;
        views: number;
        engagementRate: number;
    }>>;
    aiGenerated: z.ZodBoolean;
    aiPrompt: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    status: "failed" | "draft" | "scheduled" | "publishing" | "published";
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    content: string;
    accountId: string;
    aiGenerated: boolean;
    metadata?: Record<string, unknown> | undefined;
    media?: {
        type: "image" | "video" | "carousel";
        url: string;
        thumbnailUrl?: string | undefined;
        altText?: string | undefined;
    }[] | undefined;
    platformPostId?: string | undefined;
    scheduledAt?: string | undefined;
    publishedAt?: string | undefined;
    metrics?: {
        likes: number;
        comments: number;
        shares: number;
        views: number;
        engagementRate: number;
    } | undefined;
    aiPrompt?: string | undefined;
}, {
    id: string;
    status: "failed" | "draft" | "scheduled" | "publishing" | "published";
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    content: string;
    accountId: string;
    aiGenerated: boolean;
    metadata?: Record<string, unknown> | undefined;
    media?: {
        type: "image" | "video" | "carousel";
        url: string;
        thumbnailUrl?: string | undefined;
        altText?: string | undefined;
    }[] | undefined;
    platformPostId?: string | undefined;
    scheduledAt?: string | undefined;
    publishedAt?: string | undefined;
    metrics?: {
        likes: number;
        comments: number;
        shares: number;
        views: number;
        engagementRate: number;
    } | undefined;
    aiPrompt?: string | undefined;
}>;
export type SocialPost = z.infer<typeof SocialPostSchema>;
export declare const SocialNotificationSchema: z.ZodObject<{
    id: z.ZodString;
    accountId: z.ZodString;
    platform: z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>;
    type: z.ZodEnum<["mention", "reply", "like", "follow", "dm", "comment", "repost", "quote", "live_start", "story_mention"]>;
    title: z.ZodString;
    body: z.ZodString;
    actionUrl: z.ZodOptional<z.ZodString>;
    priority: z.ZodEnum<["low", "normal", "high", "urgent"]>;
    isRead: z.ZodBoolean;
    createdAt: z.ZodString;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "mention" | "reply" | "like" | "follow" | "dm" | "comment" | "repost" | "quote" | "live_start" | "story_mention";
    createdAt: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    accountId: string;
    isRead: boolean;
    title: string;
    body: string;
    priority: "low" | "normal" | "high" | "urgent";
    metadata?: Record<string, unknown> | undefined;
    actionUrl?: string | undefined;
}, {
    id: string;
    type: "mention" | "reply" | "like" | "follow" | "dm" | "comment" | "repost" | "quote" | "live_start" | "story_mention";
    createdAt: string;
    platform: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon";
    accountId: string;
    isRead: boolean;
    title: string;
    body: string;
    priority: "low" | "normal" | "high" | "urgent";
    metadata?: Record<string, unknown> | undefined;
    actionUrl?: string | undefined;
}>;
export type SocialNotification = z.infer<typeof SocialNotificationSchema>;
export declare const MemoryEntrySchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    type: z.ZodEnum<["conversation", "fact", "preference", "task", "contact", "event"]>;
    content: z.ZodString;
    embedding: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    importance: z.ZodNumber;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
    expiresAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "conversation" | "fact" | "preference" | "task" | "contact" | "event";
    createdAt: string;
    updatedAt: string;
    userId: string;
    content: string;
    importance: number;
    embedding?: number[] | undefined;
    metadata?: Record<string, unknown> | undefined;
    expiresAt?: string | undefined;
}, {
    id: string;
    type: "conversation" | "fact" | "preference" | "task" | "contact" | "event";
    createdAt: string;
    updatedAt: string;
    userId: string;
    content: string;
    importance: number;
    embedding?: number[] | undefined;
    metadata?: Record<string, unknown> | undefined;
    expiresAt?: string | undefined;
}>;
export type MemoryEntry = z.infer<typeof MemoryEntrySchema>;
export declare const ConversationContextSchema: z.ZodObject<{
    userId: z.ZodString;
    sessionId: z.ZodString;
    messages: z.ZodArray<z.ZodObject<{
        role: z.ZodEnum<["system", "user", "assistant", "tool"]>;
        content: z.ZodString;
        toolCalls: z.ZodOptional<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodLiteral<"function">;
            function: z.ZodObject<{
                name: z.ZodString;
                arguments: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                name: string;
                arguments: string;
            }, {
                name: string;
                arguments: string;
            }>;
        }, "strip", z.ZodTypeAny, {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }, {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }>, "many">>;
        toolCallId: z.ZodOptional<z.ZodString>;
        timestamp: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }, {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }>, "many">;
    activeSkills: z.ZodArray<z.ZodString, "many">;
    currentTask: z.ZodOptional<z.ZodString>;
    entities: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    summary: z.ZodOptional<z.ZodString>;
    tokenCount: z.ZodNumber;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    updatedAt: string;
    userId: string;
    messages: {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }[];
    sessionId: string;
    activeSkills: string[];
    entities: Record<string, unknown>;
    tokenCount: number;
    currentTask?: string | undefined;
    summary?: string | undefined;
}, {
    updatedAt: string;
    userId: string;
    messages: {
        role: "system" | "user" | "assistant" | "tool";
        content: string;
        timestamp: string;
        toolCalls?: {
            function: {
                name: string;
                arguments: string;
            };
            id: string;
            type: "function";
        }[] | undefined;
        toolCallId?: string | undefined;
    }[];
    sessionId: string;
    activeSkills: string[];
    entities: Record<string, unknown>;
    tokenCount: number;
    currentTask?: string | undefined;
    summary?: string | undefined;
}>;
export type ConversationContext = z.infer<typeof ConversationContextSchema>;
export declare const SkillSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    version: z.ZodString;
    author: z.ZodString;
    capabilities: z.ZodArray<z.ZodString, "many">;
    config: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    enabled: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    capabilities: string[];
    description: string;
    version: string;
    author: string;
    enabled: boolean;
    config?: Record<string, unknown> | undefined;
}, {
    id: string;
    name: string;
    capabilities: string[];
    description: string;
    version: string;
    author: string;
    enabled: boolean;
    config?: Record<string, unknown> | undefined;
}>;
export type Skill = z.infer<typeof SkillSchema>;
export declare const SkillInvocationSchema: z.ZodObject<{
    skillId: z.ZodString;
    action: z.ZodString;
    parameters: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    parameters: Record<string, unknown>;
    skillId: string;
    action: string;
    context?: Record<string, unknown> | undefined;
}, {
    parameters: Record<string, unknown>;
    skillId: string;
    action: string;
    context?: Record<string, unknown> | undefined;
}>;
export type SkillInvocation = z.infer<typeof SkillInvocationSchema>;
export declare const SkillResultSchema: z.ZodObject<{
    success: z.ZodBoolean;
    data: z.ZodOptional<z.ZodUnknown>;
    error: z.ZodOptional<z.ZodString>;
    followUp: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    success: boolean;
    error?: string | undefined;
    data?: unknown;
    followUp?: string[] | undefined;
}, {
    success: boolean;
    error?: string | undefined;
    data?: unknown;
    followUp?: string[] | undefined;
}>;
export type SkillResult = z.infer<typeof SkillResultSchema>;
export declare const APIErrorSchema: z.ZodObject<{
    code: z.ZodString;
    message: z.ZodString;
    details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    statusCode: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    code: string;
    message: string;
    statusCode: number;
    details?: Record<string, unknown> | undefined;
}, {
    code: string;
    message: string;
    statusCode: number;
    details?: Record<string, unknown> | undefined;
}>;
export type APIError = z.infer<typeof APIErrorSchema>;
export declare const PaginatedResponseSchema: <T extends z.ZodTypeAny>(itemSchema: T) => z.ZodObject<{
    items: z.ZodArray<T, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
    hasMore: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    items: T["_output"][];
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
}, {
    items: T["_input"][];
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
}>;
export declare const WSMessageTypeSchema: z.ZodEnum<["connect", "disconnect", "auth", "auth_result", "ping", "pong", "llm_request", "llm_response", "llm_stream_start", "llm_stream_chunk", "llm_stream_end", "llm_error", "call_incoming", "call_outgoing", "call_accept", "call_reject", "call_end", "call_state_change", "call_voice_activity", "wake_word", "social_message_new", "social_message_update", "social_conversation_new", "social_conversation_update", "social_notification", "social_post_update", "social_sync_progress", "memory_search", "memory_search_result", "memory_upsert", "skill_invoke", "skill_result", "device_register", "device_unregister", "user_presence", "notification", "error"]>;
export type WSMessageType = z.infer<typeof WSMessageTypeSchema>;
export declare const WSMessageSchema: z.ZodObject<{
    type: z.ZodEnum<["connect", "disconnect", "auth", "auth_result", "ping", "pong", "llm_request", "llm_response", "llm_stream_start", "llm_stream_chunk", "llm_stream_end", "llm_error", "call_incoming", "call_outgoing", "call_accept", "call_reject", "call_end", "call_state_change", "call_voice_activity", "wake_word", "social_message_new", "social_message_update", "social_conversation_new", "social_conversation_update", "social_notification", "social_post_update", "social_sync_progress", "memory_search", "memory_search_result", "memory_upsert", "skill_invoke", "skill_result", "device_register", "device_unregister", "user_presence", "notification", "error"]>;
    id: z.ZodString;
    timestamp: z.ZodString;
    payload: z.ZodUnknown;
    correlationId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
}, {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
}>;
export type WSMessage = z.infer<typeof WSMessageSchema>;
export declare function createWSMessage<T>(type: WSMessageType, payload: T, correlationId?: string): WSMessage;
export declare const ServerConfigSchema: z.ZodObject<{
    port: z.ZodDefault<z.ZodNumber>;
    host: z.ZodDefault<z.ZodString>;
    wsPort: z.ZodDefault<z.ZodNumber>;
    database: z.ZodObject<{
        type: z.ZodEnum<["sqlite", "postgres"]>;
        url: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        type: "sqlite" | "postgres";
        url: string;
    }, {
        type: "sqlite" | "postgres";
        url: string;
    }>;
    redis: z.ZodOptional<z.ZodObject<{
        url: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        url?: string | undefined;
    }, {
        url?: string | undefined;
    }>>;
    jwt: z.ZodObject<{
        secret: z.ZodString;
        expiresIn: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        secret: string;
        expiresIn: string;
    }, {
        secret: string;
        expiresIn?: string | undefined;
    }>;
    encryption: z.ZodObject<{
        key: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        key: string;
    }, {
        key: string;
    }>;
    ollama: z.ZodObject<{
        host: z.ZodDefault<z.ZodString>;
        defaultModel: z.ZodDefault<z.ZodString>;
        timeout: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        host: string;
        defaultModel: string;
        timeout: number;
    }, {
        host?: string | undefined;
        defaultModel?: string | undefined;
        timeout?: number | undefined;
    }>;
    agora: z.ZodObject<{
        appId: z.ZodString;
        appCertificate: z.ZodString;
        region: z.ZodOptional<z.ZodString>;
        encryptionMode: z.ZodOptional<z.ZodEnum<["aes-128-xts", "aes-256-xts", "none"]>>;
        encryptionKey: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        appId: string;
        appCertificate: string;
        region?: string | undefined;
        encryptionMode?: "none" | "aes-128-xts" | "aes-256-xts" | undefined;
        encryptionKey?: string | undefined;
    }, {
        appId: string;
        appCertificate: string;
        region?: string | undefined;
        encryptionMode?: "none" | "aes-128-xts" | "aes-256-xts" | undefined;
        encryptionKey?: string | undefined;
    }>;
    social: z.ZodObject<{
        twitter: z.ZodOptional<z.ZodObject<{
            clientId: z.ZodString;
            clientSecret: z.ZodString;
            redirectUri: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        }, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        }>>;
        instagram: z.ZodOptional<z.ZodObject<{
            appId: z.ZodString;
            appSecret: z.ZodString;
            redirectUri: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            appId: string;
            redirectUri: string;
            appSecret: string;
        }, {
            appId: string;
            redirectUri: string;
            appSecret: string;
        }>>;
        linkedin: z.ZodOptional<z.ZodObject<{
            clientId: z.ZodString;
            clientSecret: z.ZodString;
            redirectUri: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        }, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        }>>;
        facebook: z.ZodOptional<z.ZodObject<{
            appId: z.ZodString;
            appSecret: z.ZodString;
            redirectUri: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            appId: string;
            redirectUri: string;
            appSecret: string;
        }, {
            appId: string;
            redirectUri: string;
            appSecret: string;
        }>>;
        discord: z.ZodOptional<z.ZodObject<{
            clientId: z.ZodString;
            clientSecret: z.ZodString;
            redirectUri: z.ZodString;
            botToken: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
            botToken?: string | undefined;
        }, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
            botToken?: string | undefined;
        }>>;
        telegram: z.ZodOptional<z.ZodObject<{
            botToken: z.ZodString;
            webhookUrl: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            botToken: string;
            webhookUrl?: string | undefined;
        }, {
            botToken: string;
            webhookUrl?: string | undefined;
        }>>;
        whatsapp: z.ZodOptional<z.ZodObject<{
            phoneNumberId: z.ZodString;
            accessToken: z.ZodString;
            webhookVerifyToken: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            accessToken: string;
            phoneNumberId: string;
            webhookVerifyToken: string;
        }, {
            accessToken: string;
            phoneNumberId: string;
            webhookVerifyToken: string;
        }>>;
        reddit: z.ZodOptional<z.ZodObject<{
            clientId: z.ZodString;
            clientSecret: z.ZodString;
            redirectUri: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        }, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
        }>>;
        youtube: z.ZodOptional<z.ZodObject<{
            clientId: z.ZodString;
            clientSecret: z.ZodString;
            redirectUri: z.ZodString;
            apiKey: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
            apiKey?: string | undefined;
        }, {
            clientId: string;
            clientSecret: string;
            redirectUri: string;
            apiKey?: string | undefined;
        }>>;
        tiktok: z.ZodOptional<z.ZodObject<{
            clientKey: z.ZodString;
            clientSecret: z.ZodString;
            redirectUri: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            clientSecret: string;
            redirectUri: string;
            clientKey: string;
        }, {
            clientSecret: string;
            redirectUri: string;
            clientKey: string;
        }>>;
    }, "strip", z.ZodTypeAny, {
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
    }, {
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
    }>;
    logging: z.ZodObject<{
        level: z.ZodDefault<z.ZodEnum<["debug", "info", "warn", "error"]>>;
        file: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        level: "error" | "debug" | "info" | "warn";
        file?: string | undefined;
    }, {
        level?: "error" | "debug" | "info" | "warn" | undefined;
        file?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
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
}, {
    database: {
        type: "sqlite" | "postgres";
        url: string;
    };
    jwt: {
        secret: string;
        expiresIn?: string | undefined;
    };
    encryption: {
        key: string;
    };
    ollama: {
        host?: string | undefined;
        defaultModel?: string | undefined;
        timeout?: number | undefined;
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
        level?: "error" | "debug" | "info" | "warn" | undefined;
        file?: string | undefined;
    };
    port?: number | undefined;
    host?: string | undefined;
    wsPort?: number | undefined;
    redis?: {
        url?: string | undefined;
    } | undefined;
}>;
export type ServerConfig = z.infer<typeof ServerConfigSchema>;
export declare const ClientConfigSchema: z.ZodObject<{
    serverUrl: z.ZodString;
    wsUrl: z.ZodString;
    deviceId: z.ZodString;
    userId: z.ZodString;
    pushToken: z.ZodOptional<z.ZodString>;
    capabilities: z.ZodArray<z.ZodString, "many">;
    autoReconnect: z.ZodDefault<z.ZodBoolean>;
    reconnectInterval: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    capabilities: string[];
    deviceId: string;
    serverUrl: string;
    wsUrl: string;
    autoReconnect: boolean;
    reconnectInterval: number;
    pushToken?: string | undefined;
}, {
    userId: string;
    capabilities: string[];
    deviceId: string;
    serverUrl: string;
    wsUrl: string;
    pushToken?: string | undefined;
    autoReconnect?: boolean | undefined;
    reconnectInterval?: number | undefined;
}>;
export type ClientConfig = z.infer<typeof ClientConfigSchema>;
//# sourceMappingURL=index.d.ts.map