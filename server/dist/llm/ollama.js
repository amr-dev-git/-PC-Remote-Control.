"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OllamaService = void 0;
exports.getOllamaService = getOllamaService;
exports.initializeOllama = initializeOllama;
const ollama_1 = __importDefault(require("ollama"));
const config_1 = require("../core/config");
const logger_1 = require("../core/logger");
const types_1 = require("@andrion/shared/types");
const moduleLogger = logger_1.logger.child({ module: 'llm:ollama' });
class OllamaService {
    client;
    availableModels = new Map();
    defaultModel;
    constructor() {
        this.client = new ollama_1.default({
            host: config_1.config.ollama.host,
            timeout: config_1.config.ollama.timeout,
        });
        this.defaultModel = config_1.config.ollama.defaultModel;
    }
    async initialize() {
        await this.refreshModels();
        moduleLogger.info({ defaultModel: this.defaultModel }, 'Ollama service initialized');
    }
    async refreshModels() {
        try {
            const response = await this.client.list();
            this.availableModels.clear();
            for (const model of response.models) {
                const parsed = this.parseModelInfo(model.name, model.details);
                this.availableModels.set(parsed.id, parsed);
            }
            moduleLogger.debug({ count: this.availableModels.size }, 'Models refreshed');
            return Array.from(this.availableModels.values());
        }
        catch (error) {
            moduleLogger.error({ error }, 'Failed to refresh models');
            throw error;
        }
    }
    parseModelInfo(name, details) {
        const [baseName, tag] = name.split(':');
        const size = details?.parameter_size || 'Unknown';
        const quantization = details?.quantization_level || 'Unknown';
        return {
            id: name,
            name: baseName,
            size,
            quantization,
            capabilities: this.inferCapabilities(baseName, details),
            contextWindow: this.inferContextWindow(baseName, details),
            loaded: false, // Would need to check running models
        };
    }
    inferCapabilities(name, details) {
        const capabilities = ['chat', 'completion'];
        const lowerName = name.toLowerCase();
        if (lowerName.includes('vision') || lowerName.includes('llava') || lowerName.includes('bakllava')) {
            capabilities.push('vision');
        }
        if (lowerName.includes('embed')) {
            capabilities.push('embedding');
        }
        // Tool calling support - check known models
        const toolModels = ['llama3.1', 'llama3.2', 'mistral', 'mixtral', 'nemotron', 'command-r', 'phi3.5', 'qwen2.5'];
        if (toolModels.some(m => lowerName.includes(m))) {
            capabilities.push('tools');
        }
        return capabilities;
    }
    inferContextWindow(name, details) {
        const lowerName = name.toLowerCase();
        // Known context windows
        if (lowerName.includes('llama3.1') || lowerName.includes('llama3.2'))
            return 131072;
        if (lowerName.includes('mistral') && lowerName.includes('large'))
            return 131072;
        if (lowerName.includes('mistral') || lowerName.includes('mixtral'))
            return 32768;
        if (lowerName.includes('qwen2.5'))
            return 131072;
        if (lowerName.includes('phi3.5'))
            return 131072;
        if (lowerName.includes('gemma2'))
            return 8192;
        if (lowerName.includes('command-r'))
            return 131072;
        if (lowerName.includes('nemotron'))
            return 131072;
        return 8192; // Default
    }
    getModels() {
        return Array.from(this.availableModels.values());
    }
    getModel(id) {
        return this.availableModels.get(id);
    }
    getDefaultModel() {
        return this.defaultModel;
    }
    setDefaultModel(modelId) {
        if (this.availableModels.has(modelId)) {
            this.defaultModel = modelId;
            return true;
        }
        return false;
    }
    async chat(request) {
        const validatedRequest = types_1.LLMRequestSchema.parse({
            ...request,
            model: request.model || this.defaultModel,
        });
        moduleLogger.debug({ model: validatedRequest.model, messageCount: validatedRequest.messages.length }, 'Chat request');
        try {
            const response = await this.client.chat({
                model: validatedRequest.model,
                messages: validatedRequest.messages.map(m => ({
                    role: m.role,
                    content: m.content,
                    tool_calls: m.toolCalls,
                    tool_call_id: m.toolCallId,
                })),
                options: {
                    temperature: validatedRequest.temperature,
                    num_predict: validatedRequest.maxTokens,
                },
                tools: validatedRequest.tools?.map(t => ({
                    type: 'function',
                    function: t.function,
                })),
                stream: false,
            });
            const llmResponse = {
                id: response.message.tool_calls ? 'tool-call' : 'chat',
                model: validatedRequest.model,
                choices: [{
                        index: 0,
                        message: {
                            role: response.message.role,
                            content: response.message.content,
                            toolCalls: response.message.tool_calls?.map(tc => ({
                                id: tc.function.name, // Ollama doesn't return IDs, use name
                                type: 'function',
                                function: {
                                    name: tc.function.name,
                                    arguments: JSON.stringify(tc.function.arguments),
                                },
                            })),
                            timestamp: new Date().toISOString(),
                        },
                        finishReason: response.done ? 'stop' : 'length',
                    }],
                usage: {
                    promptTokens: response.prompt_eval_count,
                    completionTokens: response.eval_count,
                    totalTokens: response.prompt_eval_count + response.eval_count,
                },
            };
            return types_1.LLMResponseSchema.parse(llmResponse);
        }
        catch (error) {
            moduleLogger.error({ error, model: validatedRequest.model }, 'Chat request failed');
            throw error;
        }
    }
    async *streamChat(request) {
        const validatedRequest = types_1.LLMRequestSchema.parse({
            ...request,
            model: request.model || this.defaultModel,
        });
        moduleLogger.debug({ model: validatedRequest.model }, 'Stream chat request');
        try {
            const stream = await this.client.chat({
                model: validatedRequest.model,
                messages: validatedRequest.messages.map(m => ({
                    role: m.role,
                    content: m.content,
                    tool_calls: m.toolCalls,
                    tool_call_id: m.toolCallId,
                })),
                options: {
                    temperature: validatedRequest.temperature,
                    num_predict: validatedRequest.maxTokens,
                },
                tools: validatedRequest.tools?.map(t => ({
                    type: 'function',
                    function: t.function,
                })),
                stream: true,
            });
            let chunkIndex = 0;
            for await (const chunk of stream) {
                const streamChunk = {
                    id: `stream-${chunkIndex++}`,
                    model: validatedRequest.model,
                    choices: [{
                            index: 0,
                            delta: {
                                role: chunk.message.role,
                                content: chunk.message.content,
                                toolCalls: chunk.message.tool_calls?.map((tc, i) => ({
                                    index: i,
                                    id: tc.function.name,
                                    type: 'function',
                                    function: {
                                        name: tc.function.name,
                                        arguments: JSON.stringify(tc.function.arguments),
                                    },
                                })),
                            },
                            finishReason: chunk.done ? 'stop' : null,
                        }],
                };
                yield types_1.LLMStreamChunkSchema.parse(streamChunk);
            }
        }
        catch (error) {
            moduleLogger.error({ error, model: validatedRequest.model }, 'Stream chat failed');
            throw error;
        }
    }
    async generateEmbedding(text, model) {
        const modelToUse = model || this.defaultModel;
        const response = await this.client.embeddings({
            model: modelToUse,
            prompt: text,
        });
        return response.embedding;
    }
    async pullModel(modelName) {
        moduleLogger.info({ model: modelName }, 'Pulling model');
        await this.client.pull({ model: modelName });
        await this.refreshModels();
    }
    async deleteModel(modelName) {
        moduleLogger.info({ model: modelName }, 'Deleting model');
        await this.client.delete({ model: modelName });
        this.availableModels.delete(modelName);
    }
    async checkHealth() {
        try {
            await this.client.list();
            return true;
        }
        catch {
            return false;
        }
    }
}
exports.OllamaService = OllamaService;
// Singleton instance
let ollamaService = null;
function getOllamaService() {
    if (!ollamaService) {
        ollamaService = new OllamaService();
    }
    return ollamaService;
}
async function initializeOllama() {
    const service = getOllamaService();
    await service.initialize();
    return service;
}
