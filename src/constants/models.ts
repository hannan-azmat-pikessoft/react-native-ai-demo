import { ModelConfig } from '../types/llm';

// Hugging Face model configurations
export const MODELS: Record<string, ModelConfig> = {
    LLAMA_3_2_3B: {
        id: 'llama-3.2-3b',
        name: 'Llama 3.2 3B Instruct',
        description: 'Fast and efficient 3B parameter model for text generation',
        downloadUrl: 'https://huggingface.co/hugging-quants/Llama-3.2-3B-Instruct-Q4_K_M-GGUF/resolve/main/llama-3.2-3b-instruct-q4_k_m.gguf',
        fileName: 'llama-3.2-3b-instruct-q4_k_m.gguf',
        fileSize: 2_000_000_000, // ~2GB
        type: 'text',
    },
    SMOLVLM2: {
        id: 'smolvlm2-2.2b',
        name: 'SmolVLM2 2.2B Instruct',
        description: 'Vision-language model for image understanding and captioning',
        downloadUrl: 'https://huggingface.co/ggml-org/SmolVLM2-2.2B-Instruct-GGUF/resolve/main/smolvlm2-2.2b-instruct-Q4_K_M.gguf',
        fileName: 'smolvlm2-2.2b-instruct-Q4_K_M.gguf',
        fileSize: 1_500_000_000, // ~1.5GB
        type: 'vision',
        requiresProjector: true,
        projectorUrl: 'https://huggingface.co/ggml-org/SmolVLM2-2.2B-Instruct-GGUF/resolve/main/smolvlm2-2.2b-instruct-mmproj-Q4_0.gguf',
        projectorFileName: 'smolvlm2-2.2b-instruct-mmproj-Q4_0.gguf',
    },
};

// Default inference parameters
export const DEFAULT_INFERENCE_OPTIONS = {
    temperature: 0.7,
    topP: 0.95,
    topK: 40,
    maxTokens: 512,
    repeatPenalty: 1.1,
    nPredict: 512,
    stop: ['</s>', '<|im_end|>', '<|end|>'],
};

// Model-specific configurations
export const LLAMA_CHAT_TEMPLATE = `<|im_start|>system
You are a helpful AI assistant.<|im_end|>
<|im_start|>user
{prompt}<|im_end|>
<|im_start|>assistant
`;

export const SMOLVLM_CHAT_TEMPLATE = `<|im_start|>user
{prompt}<|im_end|>
<|im_start|>assistant
`;
