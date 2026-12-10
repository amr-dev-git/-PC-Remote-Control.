"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryService = void 0;
exports.getMemoryService = getMemoryService;
exports.initializeMemoryService = initializeMemoryService;
const database_1 = require("../core/database");
const logger_1 = require("../core/logger");
const ollama_1 = require("../llm/ollama");
const types_1 = require("@andrion/shared/types");
const moduleLogger = logger_1.logger.child({ module: 'memory' });
class MemoryService {
    ollama = (0, ollama_1.getOllamaService)();
    // Store a memory entry
    async upsertMemory(data) {
        // Generate embedding for semantic search
        const embedding = await this.generateEmbedding(data.content);
        const memory = await database_1.prisma.memoryEntry.upsert({
            where: { id: data.id || '' },
            create: {
                userId: data.userId,
                type: data.type,
                content: data.content,
                embedding: Buffer.from(new Float32Array(embedding).buffer),
                metadata: data.metadata || {},
                importance: data.importance ?? 0.5,
                expiresAt: data.expiresAt,
            },
            update: {
                content: data.content,
                embedding: Buffer.from(new Float32Array(embedding).buffer),
                metadata: data.metadata || {},
                importance: data.importance ?? 0.5,
                expiresAt: data.expiresAt,
                updatedAt: new Date(),
            },
        });
        return types_1.MemoryEntrySchema.parse({
            ...memory,
            embedding: embedding,
        });
    }
    // Search memories by semantic similarity
    async searchMemories(data) {
        const queryEmbedding = await this.generateEmbedding(data.query);
        // Build where clause
        const where = {
            userId: data.userId,
        };
        if (data.types && data.types.length > 0) {
            where.type = { in: data.types };
        }
        if (data.expiresAt) {
            where.expiresAt = { gte: new Date() };
        }
        else {
            where.OR = [
                { expiresAt: null },
                { expiresAt: { gte: new Date() } },
            ];
        }
        // Get candidate memories (in production, use vector DB like pgvector)
        const memories = await database_1.prisma.memoryEntry.findMany({
            where,
            orderBy: { importance: 'desc' },
            take: (data.limit || 10) * 3, // Get more for re-ranking
        });
        // Calculate cosine similarity
        const results = memories
            .map(memory => {
            if (!memory.embedding)
                return null;
            const storedEmbedding = new Float32Array(memory.embedding.buffer);
            const score = this.cosineSimilarity(queryEmbedding, storedEmbedding);
            if (score < (data.threshold || 0.7))
                return null;
            return {
                ...types_1.MemoryEntrySchema.parse({
                    ...memory,
                    embedding: Array.from(storedEmbedding),
                }),
                score,
            };
        })
            .filter((r) => r !== null)
            .sort((a, b) => b.score - a.score)
            .slice(0, data.limit || 10);
        return results;
    }
    // Get memories by type
    async getMemoriesByType(userId, type, limit = 50) {
        const memories = await database_1.prisma.memoryEntry.findMany({
            where: {
                userId,
                type,
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gte: new Date() } },
                ],
            },
            orderBy: { importance: 'desc' },
            take: limit,
        });
        return memories.map(m => types_1.MemoryEntrySchema.parse({
            ...m,
            embedding: m.embedding ? Array.from(new Float32Array(m.embedding.buffer)) : undefined,
        }));
    }
    // Delete a memory
    async deleteMemory(id, userId) {
        const result = await database_1.prisma.memoryEntry.deleteMany({
            where: { id, userId },
        });
        return result.count > 0;
    }
    // Get conversation context
    async getConversationContext(userId, sessionId) {
        const conversation = await database_1.prisma.conversation.findUnique({
            where: { sessionId },
        });
        if (!conversation || conversation.userId !== userId) {
            return null;
        }
        return types_1.ConversationContextSchema.parse(conversation);
    }
    // Create or update conversation context
    async upsertConversationContext(data) {
        const tokenCount = this.estimateTokens(data.messages);
        const conversation = await database_1.prisma.conversation.upsert({
            where: { sessionId: data.sessionId },
            create: {
                userId: data.userId,
                sessionId: data.sessionId,
                messages: data.messages,
                activeSkills: data.activeSkills || [],
                currentTask: data.currentTask,
                entities: data.entities || {},
                summary: data.summary,
                tokenCount,
            },
            update: {
                messages: data.messages,
                activeSkills: data.activeSkills || [],
                currentTask: data.currentTask,
                entities: data.entities || {},
                summary: data.summary,
                tokenCount,
                updatedAt: new Date(),
            },
        });
        return types_1.ConversationContextSchema.parse(conversation);
    }
    // Delete conversation context
    async deleteConversationContext(sessionId, userId) {
        const result = await database_1.prisma.conversation.deleteMany({
            where: { sessionId, userId },
        });
        return result.count > 0;
    }
    // Extract facts from conversation and store as memories
    async extractAndStoreFacts(userId, messages, sessionId) {
        if (messages.length < 2)
            return;
        // Use LLM to extract facts
        const factExtractionPrompt = `Extract key facts, preferences, and important information from this conversation. 
Return a JSON array of facts, each with:
- type: "fact" | "preference" | "contact" | "event" | "task"
- content: the fact/preference
- importance: 0.0-1.0
- metadata: any relevant context

Conversation:
${messages.slice(-10).map(m => `${m.role}: ${m.content}`).join('\n')}`;
        try {
            const response = await this.ollama.chat({
                model: this.ollama.getDefaultModel(),
                messages: [
                    { role: 'system', content: 'You are a memory extraction assistant. Return only valid JSON.' },
                    { role: 'user', content: factExtractionPrompt },
                ],
                options: { temperature: 0.3, num_predict: 1024 },
            });
            const facts = JSON.parse(response.message.content);
            for (const fact of facts) {
                await this.upsertMemory({
                    userId,
                    type: fact.type,
                    content: fact.content,
                    importance: fact.importance || 0.6,
                    metadata: {
                        ...fact.metadata,
                        sourceSession: sessionId,
                        extractedAt: new Date().toISOString(),
                    },
                });
            }
        }
        catch (error) {
            moduleLogger.error({ error, sessionId }, 'Fact extraction failed');
        }
    }
    // Summarize conversation for long-term memory
    async summarizeConversation(userId, sessionId) {
        const context = await this.getConversationContext(userId, sessionId);
        if (!context || context.messages.length < 5)
            return null;
        const summaryPrompt = `Summarize this conversation in 2-3 sentences, capturing the key topics, decisions, and outcomes:

${context.messages.slice(-20).map(m => `${m.role}: ${m.content}`).join('\n')}`;
        try {
            const response = await this.ollama.chat({
                model: this.ollama.getDefaultModel(),
                messages: [
                    { role: 'system', content: 'You are a conversation summarizer. Be concise.' },
                    { role: 'user', content: summaryPrompt },
                ],
                options: { temperature: 0.3, num_predict: 256 },
            });
            const summary = response.message.content.trim();
            // Store summary as memory
            await this.upsertMemory({
                userId,
                type: 'conversation',
                content: `Conversation summary (${sessionId}): ${summary}`,
                importance: 0.8,
                metadata: { sessionId, summarizedAt: new Date().toISOString() },
            });
            // Update conversation with summary
            await database_1.prisma.conversation.update({
                where: { sessionId },
                data: { summary },
            });
            return summary;
        }
        catch (error) {
            moduleLogger.error({ error, sessionId }, 'Conversation summarization failed');
            return null;
        }
    }
    // Get relevant context for a query (for RAG)
    async getRelevantContext(userId, query, options = {}) {
        const [memories, recentConversations] = await Promise.all([
            this.searchMemories({
                userId,
                query,
                limit: options.maxMemories || 5,
                threshold: 0.65,
            }),
            this.getRecentConversations(userId, options.includeRecentConversations || 3),
        ]);
        return { memories, recentConversations };
    }
    // Get recent conversations
    async getRecentConversations(userId, limit = 5) {
        const conversations = await database_1.prisma.conversation.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
            take: limit,
        });
        return conversations.map(c => types_1.ConversationContextSchema.parse(c));
    }
    // Cleanup expired memories
    async cleanupExpiredMemories() {
        const result = await database_1.prisma.memoryEntry.deleteMany({
            where: {
                expiresAt: { lt: new Date() },
            },
        });
        if (result.count > 0) {
            moduleLogger.info({ deleted: result.count }, 'Cleaned up expired memories');
        }
        return result.count;
    }
    // Private helpers
    async generateEmbedding(text) {
        return this.ollama.generateEmbedding(text);
    }
    cosineSimilarity(a, b) {
        if (a.length !== b.length)
            return 0;
        let dotProduct = 0;
        let normA = 0;
        let normB = 0;
        for (let i = 0; i < a.length; i++) {
            dotProduct += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        if (normA === 0 || normB === 0)
            return 0;
        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }
    estimateTokens(messages) {
        // Rough estimation: ~4 chars per token
        const totalChars = messages.reduce((sum, m) => sum + (m.content?.length || 0), 0);
        return Math.ceil(totalChars / 4);
    }
}
exports.MemoryService = MemoryService;
// Singleton
let memoryService = null;
function getMemoryService() {
    if (!memoryService) {
        memoryService = new MemoryService();
    }
    return memoryService;
}
function initializeMemoryService() {
    return getMemoryService();
}
