import Ollama from 'ollama';
import { config } from '../core/config';
import { logger } from '../core/logger';
import {
  LLMModel,
  LLMMessage,
  LLMRequest,
  LLMResponse,
  LLMStreamChunk,
  LLMModelSchema,
  LLMRequestSchema,
  LLMResponseSchema,
  LLMStreamChunkSchema,
} from '@andrion/shared/types';

const moduleLogger = logger.child({ module: 'llm:ollama' });

export class OllamaService {
  private client: Ollama;
  private availableModels: Map<string, LLMModel> = new Map();
  private defaultModel: string;

  constructor() {
    this.client = new Ollama({
      host: config.ollama.host,
      timeout: config.ollama.timeout,
    });
    this.defaultModel = config.ollama.defaultModel;
  }

  async initialize(): Promise<void> {
    await this.refreshModels();
    moduleLogger.info({ defaultModel: this.defaultModel }, 'Ollama service initialized');
  }

  async refreshModels(): Promise<LLMModel[]> {
    try {
      const response = await this.client.list();
      this.availableModels.clear();

      for (const model of response.models) {
        const parsed = this.parseModelInfo(model.name, model.details);
        this.availableModels.set(parsed.id, parsed);
      }

      moduleLogger.debug({ count: this.availableModels.size }, 'Models refreshed');
      return Array.from(this.availableModels.values());
    } catch (error) {
      moduleLogger.error({ error }, 'Failed to refresh models');
      throw error;
    }
  }

  private parseModelInfo(name: string, details?: Ollama.ListResponse['models'][0]['details']): LLMModel {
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

  private inferCapabilities(name: string, details?: Ollama.ListResponse['models'][0]['details']): LLMModel['capabilities'] {
    const capabilities: LLMModel['capabilities'] = ['chat', 'completion'];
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

  private inferContextWindow(name: string, details?: Ollama.ListResponse['models'][0]['details']): number {
    const lowerName = name.toLowerCase();

    // Known context windows
    if (lowerName.includes('llama3.1') || lowerName.includes('llama3.2')) return 131072;
    if (lowerName.includes('mistral') && lowerName.includes('large')) return 131072;
    if (lowerName.includes('mistral') || lowerName.includes('mixtral')) return 32768;
    if (lowerName.includes('qwen2.5')) return 131072;
    if (lowerName.includes('phi3.5')) return 131072;
    if (lowerName.includes('gemma2')) return 8192;
    if (lowerName.includes('command-r')) return 131072;
    if (lowerName.includes('nemotron')) return 131072;

    return 8192; // Default
  }

  getModels(): LLMModel[] {
    return Array.from(this.availableModels.values());
  }

  getModel(id: string): LLMModel | undefined {
    return this.availableModels.get(id);
  }

  getDefaultModel(): string {
    return this.defaultModel;
  }

  setDefaultModel(modelId: string): boolean {
    if (this.availableModels.has(modelId)) {
      this.defaultModel = modelId;
      return true;
    }
    return false;
  }

  async chat(request: LLMRequest): Promise<LLMResponse> {
    const validatedRequest = LLMRequestSchema.parse({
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

      const llmResponse: LLMResponse = {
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

      return LLMResponseSchema.parse(llmResponse);
    } catch (error) {
      moduleLogger.error({ error, model: validatedRequest.model }, 'Chat request failed');
      throw error;
    }
  }

  async *streamChat(request: LLMRequest): AsyncGenerator<LLMStreamChunk, void, unknown> {
    const validatedRequest = LLMRequestSchema.parse({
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
        const streamChunk: LLMStreamChunk = {
          id: `stream-${chunkIndex++}`,
          model: validatedRequest.model,
          choices: [{
            index: 0,
            delta: {
              role: chunk.message.role as 'assistant',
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

        yield LLMStreamChunkSchema.parse(streamChunk);
      }
    } catch (error) {
      moduleLogger.error({ error, model: validatedRequest.model }, 'Stream chat failed');
      throw error;
    }
  }

  async generateEmbedding(text: string, model?: string): Promise<number[]> {
    const modelToUse = model || this.defaultModel;
    const response = await this.client.embeddings({
      model: modelToUse,
      prompt: text,
    });
    return response.embedding;
  }

  async pullModel(modelName: string): Promise<void> {
    moduleLogger.info({ model: modelName }, 'Pulling model');
    await this.client.pull({ model: modelName });
    await this.refreshModels();
  }

  async deleteModel(modelName: string): Promise<void> {
    moduleLogger.info({ model: modelName }, 'Deleting model');
    await this.client.delete({ model: modelName });
    this.availableModels.delete(modelName);
  }

  async checkHealth(): Promise<boolean> {
    try {
      await this.client.list();
      return true;
    } catch {
      return false;
    }
  }
}

// Singleton instance
let ollamaService: OllamaService | null = null;

export function getOllamaService(): OllamaService {
  if (!ollamaService) {
    ollamaService = new OllamaService();
  }
  return ollamaService;
}

export async function initializeOllama(): Promise<OllamaService> {
  const service = getOllamaService();
  await service.initialize();
  return service;
}