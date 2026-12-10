import { LLMModel, LLMRequest, LLMResponse, LLMStreamChunk } from '@andrion/shared/types';
export declare class OllamaService {
    private client;
    private availableModels;
    private defaultModel;
    constructor();
    initialize(): Promise<void>;
    refreshModels(): Promise<LLMModel[]>;
    private parseModelInfo;
    private inferCapabilities;
    private inferContextWindow;
    getModels(): LLMModel[];
    getModel(id: string): LLMModel | undefined;
    getDefaultModel(): string;
    setDefaultModel(modelId: string): boolean;
    chat(request: LLMRequest): Promise<LLMResponse>;
    streamChat(request: LLMRequest): AsyncGenerator<LLMStreamChunk, void, unknown>;
    generateEmbedding(text: string, model?: string): Promise<number[]>;
    pullModel(modelName: string): Promise<void>;
    deleteModel(modelName: string): Promise<void>;
    checkHealth(): Promise<boolean>;
}
export declare function getOllamaService(): OllamaService;
export declare function initializeOllama(): Promise<OllamaService>;
//# sourceMappingURL=ollama.d.ts.map