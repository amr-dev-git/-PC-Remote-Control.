import { z } from 'zod';
import { WSMessageTypeSchema, WSMessage } from '../types';
export declare const ConnectPayloadSchema: z.ZodObject<{
    deviceId: z.ZodString;
    userId: z.ZodString;
    platform: z.ZodEnum<["ios", "android", "web", "windows", "macos", "linux"]>;
    version: z.ZodString;
    capabilities: z.ZodArray<z.ZodString, "many">;
    pushToken: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
    capabilities: string[];
    deviceId: string;
    version: string;
    pushToken?: string | undefined;
}, {
    userId: string;
    platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
    capabilities: string[];
    deviceId: string;
    version: string;
    pushToken?: string | undefined;
}>;
export declare const AuthPayloadSchema: z.ZodObject<{
    token: z.ZodString;
    deviceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    token: string;
    deviceId: string;
}, {
    token: string;
    deviceId: string;
}>;
export declare const AuthResultPayloadSchema: z.ZodObject<{
    success: z.ZodBoolean;
    user: z.ZodOptional<z.ZodObject<{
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
    }>>;
    devices: z.ZodOptional<z.ZodArray<z.ZodObject<{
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
    }>, "many">>;
    error: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    success: boolean;
    user?: {
        id: string;
        name: string;
        preferences: Record<string, unknown>;
        createdAt: string;
        updatedAt: string;
        avatarUrl?: string | undefined;
    } | undefined;
    error?: string | undefined;
    devices?: {
        id: string;
        name: string;
        userId: string;
        platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
        lastActiveAt: string;
        capabilities: string[];
        pushToken?: string | undefined;
    }[] | undefined;
}, {
    success: boolean;
    user?: {
        id: string;
        name: string;
        preferences: Record<string, unknown>;
        createdAt: string;
        updatedAt: string;
        avatarUrl?: string | undefined;
    } | undefined;
    error?: string | undefined;
    devices?: {
        id: string;
        name: string;
        userId: string;
        platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
        lastActiveAt: string;
        capabilities: string[];
        pushToken?: string | undefined;
    }[] | undefined;
}>;
export declare const LLMRequestPayloadSchema: z.ZodObject<{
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
export declare const LLMResponsePayloadSchema: z.ZodObject<{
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
export declare const LLMStreamStartPayloadSchema: z.ZodObject<{
    requestId: z.ZodString;
    model: z.ZodString;
}, "strip", z.ZodTypeAny, {
    model: string;
    requestId: string;
}, {
    model: string;
    requestId: string;
}>;
export declare const LLMStreamChunkPayloadSchema: z.ZodObject<{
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
} & {
    requestId: z.ZodString;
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
    requestId: string;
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
    requestId: string;
}>;
export declare const LLMStreamEndPayloadSchema: z.ZodObject<{
    requestId: z.ZodString;
    finishReason: z.ZodEnum<["stop", "length", "tool_calls", "error"]>;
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
    finishReason: "length" | "stop" | "tool_calls" | "error";
    requestId: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    } | undefined;
}, {
    finishReason: "length" | "stop" | "tool_calls" | "error";
    requestId: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    } | undefined;
}>;
export declare const LLMErrorPayloadSchema: z.ZodObject<{
    requestId: z.ZodString;
    error: z.ZodObject<{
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
}, "strip", z.ZodTypeAny, {
    error: {
        code: string;
        message: string;
        statusCode: number;
        details?: Record<string, unknown> | undefined;
    };
    requestId: string;
}, {
    error: {
        code: string;
        message: string;
        statusCode: number;
        details?: Record<string, unknown> | undefined;
    };
    requestId: string;
}>;
export declare const CallIncomingPayloadSchema: z.ZodObject<{
    call: z.ZodObject<{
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
    agoraToken: z.ZodString;
    channelName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    channelName: string;
    call: {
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
    };
    agoraToken: string;
}, {
    channelName: string;
    call: {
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
    };
    agoraToken: string;
}>;
export declare const CallOutgoingPayloadSchema: z.ZodObject<{
    remoteUserId: z.ZodString;
    remoteUserName: z.ZodString;
    remoteAvatarUrl: z.ZodOptional<z.ZodString>;
    isVideo: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    remoteUserId: string;
    remoteUserName: string;
    isVideo: boolean;
    remoteAvatarUrl?: string | undefined;
}, {
    remoteUserId: string;
    remoteUserName: string;
    remoteAvatarUrl?: string | undefined;
    isVideo?: boolean | undefined;
}>;
export declare const CallAcceptPayloadSchema: z.ZodObject<{
    callId: z.ZodString;
    agoraToken: z.ZodString;
    channelName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    channelName: string;
    callId: string;
    agoraToken: string;
}, {
    channelName: string;
    callId: string;
    agoraToken: string;
}>;
export declare const CallRejectPayloadSchema: z.ZodObject<{
    callId: z.ZodString;
    reason: z.ZodOptional<z.ZodEnum<["busy", "declined", "missed", "offline"]>>;
}, "strip", z.ZodTypeAny, {
    callId: string;
    reason?: "busy" | "declined" | "missed" | "offline" | undefined;
}, {
    callId: string;
    reason?: "busy" | "declined" | "missed" | "offline" | undefined;
}>;
export declare const CallEndPayloadSchema: z.ZodObject<{
    callId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    callId: string;
}, {
    callId: string;
}>;
export declare const CallStateChangePayloadSchema: z.ZodObject<{
    callId: z.ZodString;
    state: z.ZodEnum<["idle", "incoming", "outgoing", "connecting", "connected", "hold", "ending", "ended", "failed"]>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    state: "idle" | "incoming" | "outgoing" | "connecting" | "connected" | "hold" | "ending" | "ended" | "failed";
    callId: string;
    metadata?: Record<string, unknown> | undefined;
}, {
    state: "idle" | "incoming" | "outgoing" | "connecting" | "connected" | "hold" | "ending" | "ended" | "failed";
    callId: string;
    metadata?: Record<string, unknown> | undefined;
}>;
export declare const CallVoiceActivityPayloadSchema: z.ZodObject<{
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
export declare const WakeWordPayloadSchema: z.ZodObject<{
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
export declare const SocialMessageNewPayloadSchema: z.ZodObject<{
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
export declare const SocialMessageUpdatePayloadSchema: z.ZodObject<{
    messageId: z.ZodString;
    updates: z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        accountId: z.ZodOptional<z.ZodString>;
        platform: z.ZodOptional<z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>>;
        platformMessageId: z.ZodOptional<z.ZodString>;
        conversationId: z.ZodOptional<z.ZodString>;
        direction: z.ZodOptional<z.ZodEnum<["inbound", "outbound"]>>;
        from: z.ZodOptional<z.ZodObject<{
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
        }>>;
        to: z.ZodOptional<z.ZodArray<z.ZodObject<{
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
        }>, "many">>;
        content: z.ZodOptional<z.ZodString>;
        media: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodObject<{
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
        }>, "many">>>;
        metadata: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
        sentAt: z.ZodOptional<z.ZodString>;
        receivedAt: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        readAt: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        isRead: z.ZodOptional<z.ZodBoolean>;
        isArchived: z.ZodOptional<z.ZodBoolean>;
        aiDraft: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        aiDraftApproved: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    }, "strip", z.ZodTypeAny, {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        direction?: "inbound" | "outbound" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        platformMessageId?: string | undefined;
        conversationId?: string | undefined;
        from?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        } | undefined;
        to?: {
            id: string;
            username: string;
            displayName: string;
        }[] | undefined;
        media?: {
            type: "image" | "video" | "audio" | "document";
            size: number;
            url: string;
            mimeType: string;
            thumbnailUrl?: string | undefined;
        }[] | undefined;
        sentAt?: string | undefined;
        receivedAt?: string | undefined;
        readAt?: string | undefined;
        isRead?: boolean | undefined;
        isArchived?: boolean | undefined;
        aiDraft?: string | undefined;
        aiDraftApproved?: boolean | undefined;
    }, {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        direction?: "inbound" | "outbound" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        platformMessageId?: string | undefined;
        conversationId?: string | undefined;
        from?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        } | undefined;
        to?: {
            id: string;
            username: string;
            displayName: string;
        }[] | undefined;
        media?: {
            type: "image" | "video" | "audio" | "document";
            size: number;
            url: string;
            mimeType: string;
            thumbnailUrl?: string | undefined;
        }[] | undefined;
        sentAt?: string | undefined;
        receivedAt?: string | undefined;
        readAt?: string | undefined;
        isRead?: boolean | undefined;
        isArchived?: boolean | undefined;
        aiDraft?: string | undefined;
        aiDraftApproved?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    messageId: string;
    updates: {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        direction?: "inbound" | "outbound" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        platformMessageId?: string | undefined;
        conversationId?: string | undefined;
        from?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        } | undefined;
        to?: {
            id: string;
            username: string;
            displayName: string;
        }[] | undefined;
        media?: {
            type: "image" | "video" | "audio" | "document";
            size: number;
            url: string;
            mimeType: string;
            thumbnailUrl?: string | undefined;
        }[] | undefined;
        sentAt?: string | undefined;
        receivedAt?: string | undefined;
        readAt?: string | undefined;
        isRead?: boolean | undefined;
        isArchived?: boolean | undefined;
        aiDraft?: string | undefined;
        aiDraftApproved?: boolean | undefined;
    };
}, {
    messageId: string;
    updates: {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        direction?: "inbound" | "outbound" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        platformMessageId?: string | undefined;
        conversationId?: string | undefined;
        from?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        } | undefined;
        to?: {
            id: string;
            username: string;
            displayName: string;
        }[] | undefined;
        media?: {
            type: "image" | "video" | "audio" | "document";
            size: number;
            url: string;
            mimeType: string;
            thumbnailUrl?: string | undefined;
        }[] | undefined;
        sentAt?: string | undefined;
        receivedAt?: string | undefined;
        readAt?: string | undefined;
        isRead?: boolean | undefined;
        isArchived?: boolean | undefined;
        aiDraft?: string | undefined;
        aiDraftApproved?: boolean | undefined;
    };
}>;
export declare const SocialConversationNewPayloadSchema: z.ZodObject<{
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
export declare const SocialConversationUpdatePayloadSchema: z.ZodObject<{
    conversationId: z.ZodString;
    updates: z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        accountId: z.ZodOptional<z.ZodString>;
        platform: z.ZodOptional<z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>>;
        platformConversationId: z.ZodOptional<z.ZodString>;
        title: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        participants: z.ZodOptional<z.ZodArray<z.ZodObject<{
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
        }>, "many">>;
        lastMessageAt: z.ZodOptional<z.ZodString>;
        unreadCount: z.ZodOptional<z.ZodNumber>;
        isPinned: z.ZodOptional<z.ZodBoolean>;
        isArchived: z.ZodOptional<z.ZodBoolean>;
        metadata: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
    }, "strip", z.ZodTypeAny, {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        isArchived?: boolean | undefined;
        platformConversationId?: string | undefined;
        title?: string | undefined;
        participants?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        }[] | undefined;
        lastMessageAt?: string | undefined;
        unreadCount?: number | undefined;
        isPinned?: boolean | undefined;
    }, {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        isArchived?: boolean | undefined;
        platformConversationId?: string | undefined;
        title?: string | undefined;
        participants?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        }[] | undefined;
        lastMessageAt?: string | undefined;
        unreadCount?: number | undefined;
        isPinned?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    conversationId: string;
    updates: {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        isArchived?: boolean | undefined;
        platformConversationId?: string | undefined;
        title?: string | undefined;
        participants?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        }[] | undefined;
        lastMessageAt?: string | undefined;
        unreadCount?: number | undefined;
        isPinned?: boolean | undefined;
    };
}, {
    conversationId: string;
    updates: {
        id?: string | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
        isArchived?: boolean | undefined;
        platformConversationId?: string | undefined;
        title?: string | undefined;
        participants?: {
            id: string;
            username: string;
            displayName: string;
            avatarUrl?: string | undefined;
        }[] | undefined;
        lastMessageAt?: string | undefined;
        unreadCount?: number | undefined;
        isPinned?: boolean | undefined;
    };
}>;
export declare const SocialNotificationPayloadSchema: z.ZodObject<{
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
export declare const SocialPostUpdatePayloadSchema: z.ZodObject<{
    postId: z.ZodString;
    updates: z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        accountId: z.ZodOptional<z.ZodString>;
        platform: z.ZodOptional<z.ZodEnum<["twitter", "instagram", "linkedin", "facebook", "discord", "telegram", "whatsapp", "reddit", "youtube", "tiktok", "threads", "bluesky", "mastodon"]>>;
        platformPostId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        content: z.ZodOptional<z.ZodString>;
        media: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodObject<{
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
        }>, "many">>>;
        status: z.ZodOptional<z.ZodEnum<["draft", "scheduled", "publishing", "published", "failed"]>>;
        scheduledAt: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        publishedAt: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        metrics: z.ZodOptional<z.ZodOptional<z.ZodObject<{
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
        }>>>;
        aiGenerated: z.ZodOptional<z.ZodBoolean>;
        aiPrompt: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        metadata: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
    }, "strip", z.ZodTypeAny, {
        id?: string | undefined;
        status?: "failed" | "draft" | "scheduled" | "publishing" | "published" | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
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
        aiGenerated?: boolean | undefined;
        aiPrompt?: string | undefined;
    }, {
        id?: string | undefined;
        status?: "failed" | "draft" | "scheduled" | "publishing" | "published" | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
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
        aiGenerated?: boolean | undefined;
        aiPrompt?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    updates: {
        id?: string | undefined;
        status?: "failed" | "draft" | "scheduled" | "publishing" | "published" | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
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
        aiGenerated?: boolean | undefined;
        aiPrompt?: string | undefined;
    };
    postId: string;
}, {
    updates: {
        id?: string | undefined;
        status?: "failed" | "draft" | "scheduled" | "publishing" | "published" | undefined;
        platform?: "twitter" | "instagram" | "linkedin" | "facebook" | "discord" | "telegram" | "whatsapp" | "reddit" | "youtube" | "tiktok" | "threads" | "bluesky" | "mastodon" | undefined;
        content?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
        accountId?: string | undefined;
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
        aiGenerated?: boolean | undefined;
        aiPrompt?: string | undefined;
    };
    postId: string;
}>;
export declare const SocialSyncProgressPayloadSchema: z.ZodObject<{
    accountId: z.ZodString;
    platform: z.ZodString;
    progress: z.ZodNumber;
    status: z.ZodEnum<["idle", "syncing", "completed", "error"]>;
    error: z.ZodOptional<z.ZodString>;
    stats: z.ZodOptional<z.ZodObject<{
        messages: z.ZodNumber;
        conversations: z.ZodNumber;
        notifications: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        messages: number;
        conversations: number;
        notifications: number;
    }, {
        messages: number;
        conversations: number;
        notifications: number;
    }>>;
}, "strip", z.ZodTypeAny, {
    status: "error" | "idle" | "syncing" | "completed";
    platform: string;
    accountId: string;
    progress: number;
    error?: string | undefined;
    stats?: {
        messages: number;
        conversations: number;
        notifications: number;
    } | undefined;
}, {
    status: "error" | "idle" | "syncing" | "completed";
    platform: string;
    accountId: string;
    progress: number;
    error?: string | undefined;
    stats?: {
        messages: number;
        conversations: number;
        notifications: number;
    } | undefined;
}>;
export declare const MemorySearchPayloadSchema: z.ZodObject<{
    query: z.ZodString;
    userId: z.ZodString;
    types: z.ZodOptional<z.ZodArray<z.ZodEnum<["conversation", "fact", "preference", "task", "contact", "event"]>, "many">>;
    limit: z.ZodDefault<z.ZodNumber>;
    threshold: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    query: string;
    limit: number;
    threshold: number;
    types?: ("conversation" | "fact" | "preference" | "task" | "contact" | "event")[] | undefined;
}, {
    userId: string;
    query: string;
    types?: ("conversation" | "fact" | "preference" | "task" | "contact" | "event")[] | undefined;
    limit?: number | undefined;
    threshold?: number | undefined;
}>;
export declare const MemorySearchResultPayloadSchema: z.ZodObject<{
    query: z.ZodString;
    results: z.ZodArray<z.ZodObject<{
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
    } & {
        score: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        type: "conversation" | "fact" | "preference" | "task" | "contact" | "event";
        createdAt: string;
        updatedAt: string;
        userId: string;
        content: string;
        importance: number;
        score: number;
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
        score: number;
        embedding?: number[] | undefined;
        metadata?: Record<string, unknown> | undefined;
        expiresAt?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    query: string;
    results: {
        id: string;
        type: "conversation" | "fact" | "preference" | "task" | "contact" | "event";
        createdAt: string;
        updatedAt: string;
        userId: string;
        content: string;
        importance: number;
        score: number;
        embedding?: number[] | undefined;
        metadata?: Record<string, unknown> | undefined;
        expiresAt?: string | undefined;
    }[];
}, {
    query: string;
    results: {
        id: string;
        type: "conversation" | "fact" | "preference" | "task" | "contact" | "event";
        createdAt: string;
        updatedAt: string;
        userId: string;
        content: string;
        importance: number;
        score: number;
        embedding?: number[] | undefined;
        metadata?: Record<string, unknown> | undefined;
        expiresAt?: string | undefined;
    }[];
}>;
export declare const MemoryUpsertPayloadSchema: z.ZodObject<Omit<{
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
}, "id" | "createdAt" | "updatedAt"> & {
    id: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: "conversation" | "fact" | "preference" | "task" | "contact" | "event";
    userId: string;
    content: string;
    importance: number;
    id?: string | undefined;
    embedding?: number[] | undefined;
    metadata?: Record<string, unknown> | undefined;
    expiresAt?: string | undefined;
}, {
    type: "conversation" | "fact" | "preference" | "task" | "contact" | "event";
    userId: string;
    content: string;
    importance: number;
    id?: string | undefined;
    embedding?: number[] | undefined;
    metadata?: Record<string, unknown> | undefined;
    expiresAt?: string | undefined;
}>;
export declare const SkillInvokePayloadSchema: z.ZodObject<{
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
export declare const SkillResultPayloadSchema: z.ZodObject<{
    success: z.ZodBoolean;
    data: z.ZodOptional<z.ZodUnknown>;
    error: z.ZodOptional<z.ZodString>;
    followUp: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
} & {
    invocationId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    success: boolean;
    invocationId: string;
    error?: string | undefined;
    data?: unknown;
    followUp?: string[] | undefined;
}, {
    success: boolean;
    invocationId: string;
    error?: string | undefined;
    data?: unknown;
    followUp?: string[] | undefined;
}>;
export declare const DeviceRegisterPayloadSchema: z.ZodObject<{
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
export declare const DeviceUnregisterPayloadSchema: z.ZodObject<{
    deviceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    deviceId: string;
}, {
    deviceId: string;
}>;
export declare const UserPresencePayloadSchema: z.ZodObject<{
    userId: z.ZodString;
    status: z.ZodEnum<["online", "away", "busy", "offline"]>;
    deviceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "busy" | "offline" | "online" | "away";
    userId: string;
    deviceId?: string | undefined;
}, {
    status: "busy" | "offline" | "online" | "away";
    userId: string;
    deviceId?: string | undefined;
}>;
export declare const NotificationPayloadSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["info", "success", "warning", "error", "call", "message", "social"]>;
    title: z.ZodString;
    body: z.ZodString;
    actionUrl: z.ZodOptional<z.ZodString>;
    actionLabel: z.ZodOptional<z.ZodString>;
    priority: z.ZodDefault<z.ZodEnum<["low", "normal", "high", "urgent"]>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "message" | "error" | "success" | "social" | "info" | "call" | "warning";
    title: string;
    body: string;
    priority: "low" | "normal" | "high" | "urgent";
    metadata?: Record<string, unknown> | undefined;
    actionUrl?: string | undefined;
    actionLabel?: string | undefined;
}, {
    id: string;
    type: "message" | "error" | "success" | "social" | "info" | "call" | "warning";
    title: string;
    body: string;
    metadata?: Record<string, unknown> | undefined;
    actionUrl?: string | undefined;
    priority?: "low" | "normal" | "high" | "urgent" | undefined;
    actionLabel?: string | undefined;
}>;
export declare const ErrorPayloadSchema: z.ZodObject<{
    code: z.ZodString;
    message: z.ZodString;
    details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    statusCode: z.ZodNumber;
} & {
    context: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    code: string;
    message: string;
    statusCode: number;
    context?: string | undefined;
    details?: Record<string, unknown> | undefined;
}, {
    code: string;
    message: string;
    statusCode: number;
    context?: string | undefined;
    details?: Record<string, unknown> | undefined;
}>;
export declare const createConnectMessage: (payload: z.infer<typeof ConnectPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createAuthMessage: (payload: z.infer<typeof AuthPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createAuthResultMessage: (payload: z.infer<typeof AuthResultPayloadSchema>, correlationId?: string) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createLLMRequestMessage: (payload: z.infer<typeof LLMRequestPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createLLMResponseMessage: (payload: z.infer<typeof LLMResponsePayloadSchema>, correlationId?: string) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createLLMStreamStartMessage: (payload: z.infer<typeof LLMStreamStartPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createLLMStreamChunkMessage: (payload: z.infer<typeof LLMStreamChunkPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createLLMStreamEndMessage: (payload: z.infer<typeof LLMStreamEndPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createLLMErrorMessage: (payload: z.infer<typeof LLMErrorPayloadSchema>, correlationId?: string) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createCallIncomingMessage: (payload: z.infer<typeof CallIncomingPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createCallOutgoingMessage: (payload: z.infer<typeof CallOutgoingPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createCallAcceptMessage: (payload: z.infer<typeof CallAcceptPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createCallRejectMessage: (payload: z.infer<typeof CallRejectPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createCallEndMessage: (payload: z.infer<typeof CallEndPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createCallStateChangeMessage: (payload: z.infer<typeof CallStateChangePayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createCallVoiceActivityMessage: (payload: z.infer<typeof CallVoiceActivityPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createWakeWordMessage: (payload: z.infer<typeof WakeWordPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSocialMessageNewMessage: (payload: z.infer<typeof SocialMessageNewPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSocialMessageUpdateMessage: (payload: z.infer<typeof SocialMessageUpdatePayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSocialConversationNewMessage: (payload: z.infer<typeof SocialConversationNewPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSocialConversationUpdateMessage: (payload: z.infer<typeof SocialConversationUpdatePayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSocialNotificationMessage: (payload: z.infer<typeof SocialNotificationPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSocialPostUpdateMessage: (payload: z.infer<typeof SocialPostUpdatePayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSocialSyncProgressMessage: (payload: z.infer<typeof SocialSyncProgressPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createMemorySearchMessage: (payload: z.infer<typeof MemorySearchPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createMemorySearchResultMessage: (payload: z.infer<typeof MemorySearchResultPayloadSchema>, correlationId?: string) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createMemoryUpsertMessage: (payload: z.infer<typeof MemoryUpsertPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSkillInvokeMessage: (payload: z.infer<typeof SkillInvokePayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createSkillResultMessage: (payload: z.infer<typeof SkillResultPayloadSchema>, correlationId?: string) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createDeviceRegisterMessage: (payload: z.infer<typeof DeviceRegisterPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createDeviceUnregisterMessage: (payload: z.infer<typeof DeviceUnregisterPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createUserPresenceMessage: (payload: z.infer<typeof UserPresencePayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createNotificationMessage: (payload: z.infer<typeof NotificationPayloadSchema>) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare const createErrorMessage: (payload: z.infer<typeof ErrorPayloadSchema>, correlationId?: string) => {
    id: string;
    type: "error" | "connect" | "disconnect" | "auth" | "auth_result" | "ping" | "pong" | "llm_request" | "llm_response" | "llm_stream_start" | "llm_stream_chunk" | "llm_stream_end" | "llm_error" | "call_incoming" | "call_outgoing" | "call_accept" | "call_reject" | "call_end" | "call_state_change" | "call_voice_activity" | "wake_word" | "social_message_new" | "social_message_update" | "social_conversation_new" | "social_conversation_update" | "social_notification" | "social_post_update" | "social_sync_progress" | "memory_search" | "memory_search_result" | "memory_upsert" | "skill_invoke" | "skill_result" | "device_register" | "device_unregister" | "user_presence" | "notification";
    timestamp: string;
    payload?: unknown;
    correlationId?: string | undefined;
};
export declare function isWSMessage(obj: unknown): obj is WSMessage;
export declare function getMessageType(message: WSMessage): z.infer<typeof WSMessageTypeSchema>;
export declare const PayloadValidators: Record<z.infer<typeof WSMessageTypeSchema>, z.ZodSchema>;
export declare function validatePayload(type: z.infer<typeof WSMessageTypeSchema>, payload: unknown): z.SafeParseSuccess<any> | z.SafeParseError<any> | {
    success: boolean;
    error: string;
};
export declare const WS_PROTOCOL_VERSION = "1.0";
export declare const WS_HEARTBEAT_INTERVAL = 30000;
export declare const WS_RECONNECT_MAX_ATTEMPTS = 10;
export declare const WS_RECONNECT_BASE_DELAY = 1000;
export declare const WS_MAX_MESSAGE_SIZE: number;
export type { WSMessage, WSMessageType } from '../types';
//# sourceMappingURL=websocket.d.ts.map