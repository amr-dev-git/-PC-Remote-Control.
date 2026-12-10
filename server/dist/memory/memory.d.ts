import { MemoryEntry, MemoryType, ConversationContext } from '@andrion/shared/types';
export declare class MemoryService {
    private ollama;
    upsertMemory(data: {
        userId: string;
        type: MemoryType;
        content: string;
        metadata?: Record<string, unknown>;
        importance?: number;
        expiresAt?: Date;
        id?: string;
    }): Promise<MemoryEntry>;
    searchMemories(data: {
        userId: string;
        query: string;
        types?: MemoryType[];
        limit?: number;
        threshold?: number;
    }): Promise<Array<MemoryEntry & {
        score: number;
    }>>;
    getMemoriesByType(userId: string, type: MemoryType, limit?: number): Promise<MemoryEntry[]>;
    deleteMemory(id: string, userId: string): Promise<boolean>;
    getConversationContext(userId: string, sessionId: string): Promise<ConversationContext | null>;
    upsertConversationContext(data: {
        userId: string;
        sessionId: string;
        messages: any[];
        activeSkills?: string[];
        currentTask?: string;
        entities?: Record<string, unknown>;
        summary?: string;
    }): Promise<ConversationContext>;
    deleteConversationContext(sessionId: string, userId: string): Promise<boolean>;
    extractAndStoreFacts(userId: string, messages: any[], sessionId: string): Promise<void>;
    summarizeConversation(userId: string, sessionId: string): Promise<string | null>;
    getRelevantContext(userId: string, query: string, options?: {
        maxMemories?: number;
        maxConversationTokens?: number;
        includeRecentConversations?: number;
    }): Promise<{
        memories: Array<MemoryEntry & {
            score: number;
        }>;
        recentConversations: ConversationContext[];
    }>;
    getRecentConversations(userId: string, limit?: number): Promise<ConversationContext[]>;
    cleanupExpiredMemories(): Promise<number>;
    private generateEmbedding;
    private cosineSimilarity;
    private estimateTokens;
}
export declare function getMemoryService(): MemoryService;
export declare function initializeMemoryService(): MemoryService;
//# sourceMappingURL=memory.d.ts.map