import { initLlama, LlamaContext } from 'llama.rn';
import { InferenceOptions, GenerateTextResponse, ModelError } from '../types/llm';
import { DEFAULT_INFERENCE_OPTIONS } from '../constants/models';
import { ModelDownloader } from './modelDownloader';

export class LLMService {
    private static context: LlamaContext | null = null;
    private static currentModelPath: string | null = null;

    /**
     * Initialize and load a model
     */
    static async loadModel(modelPath: string): Promise<void> {
        try {
            // Release previous model if loaded
            if (this.context) {
                await this.releaseModel();
            }

            console.log(`Loading model from: ${modelPath}`);

            this.context = await initLlama({
                model: modelPath,
                use_mlock: true,
                n_ctx: 2048, // Context window size
                n_gpu_layers: 99, // Use GPU acceleration (Metal on iOS, OpenCL on Android)
                embedding: false,
            });

            this.currentModelPath = modelPath;
            console.log('Model loaded successfully');
        } catch (error) {
            console.error('Error loading model:', error);
            throw new ModelError(
                `Failed to load model: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'LOAD_ERROR',
                error
            );
        }
    }

    /**
     * Generate text completion
     */
    static async generateText(
        prompt: string,
        options: InferenceOptions = {}
    ): Promise<GenerateTextResponse> {
        if (!this.context) {
            throw new ModelError('Model not loaded', 'MODEL_NOT_LOADED');
        }

        try {
            const startTime = Date.now();

            const result = await this.context.completion(
                {
                    prompt,
                    temperature: options.temperature ?? DEFAULT_INFERENCE_OPTIONS.temperature,
                    top_p: options.topP ?? DEFAULT_INFERENCE_OPTIONS.topP,
                    top_k: options.topK ?? DEFAULT_INFERENCE_OPTIONS.topK,
                    n_predict: options.nPredict ?? DEFAULT_INFERENCE_OPTIONS.nPredict,
                    stop: options.stop ?? DEFAULT_INFERENCE_OPTIONS.stop,
                },
                (data) => {
                    // Token callback for streaming (can be used in hook)
                    console.log('Token:', data.token);
                }
            );

            const timeTaken = Date.now() - startTime;

            return {
                text: result.text,
                tokensGenerated: result.tokens_predicted ?? 0,
                timeTaken,
            };
        } catch (error) {
            console.error('Error generating text:', error);
            throw new ModelError(
                `Failed to generate text: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'GENERATION_ERROR',
                error
            );
        }
    }

    /**
     * Generate text with streaming tokens
     */
    static async* streamText(
        prompt: string,
        options: InferenceOptions = {}
    ): AsyncGenerator<string, void, unknown> {
        if (!this.context) {
            throw new ModelError('Model not loaded', 'MODEL_NOT_LOADED');
        }

        try {
            const tokens: string[] = [];

            await this.context.completion(
                {
                    prompt,
                    temperature: options.temperature ?? DEFAULT_INFERENCE_OPTIONS.temperature,
                    top_p: options.topP ?? DEFAULT_INFERENCE_OPTIONS.topP,
                    top_k: options.topK ?? DEFAULT_INFERENCE_OPTIONS.topK,
                    n_predict: options.nPredict ?? DEFAULT_INFERENCE_OPTIONS.nPredict,
                    stop: options.stop ?? DEFAULT_INFERENCE_OPTIONS.stop,
                },
                (data) => {
                    tokens.push(data.token);
                }
            );

            for (const token of tokens) {
                yield token;
            }
        } catch (error) {
            console.error('Error streaming text:', error);
            throw new ModelError(
                `Failed to stream text: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'STREAM_ERROR',
                error
            );
        }
    }

    /**
     * Stop ongoing generation
     */
    static async stopGeneration(): Promise<void> {
        if (this.context) {
            try {
                await this.context.stopCompletion();
                console.log('Generation stopped');
            } catch (error) {
                console.error('Error stopping generation:', error);
            }
        }
    }

    /**
     * Release model and free memory
     */
    static async releaseModel(): Promise<void> {
        if (this.context) {
            try {
                await this.context.release();
                this.context = null;
                this.currentModelPath = null;
                console.log('Model released');
            } catch (error) {
                console.error('Error releasing model:', error);
            }
        }
    }

    /**
     * Check if model is loaded
     */
    static isModelLoaded(): boolean {
        return this.context !== null;
    }

    /**
     * Get current model path
     */
    static getCurrentModelPath(): string | null {
        return this.currentModelPath;
    }
}
