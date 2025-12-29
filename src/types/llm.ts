// Model configuration types
export interface ModelConfig {
    id: string;
    name: string;
    description: string;
    downloadUrl: string;
    fileName: string;
    fileSize: number; // in bytes
    type: 'text' | 'vision';
    requiresProjector?: boolean;
    projectorUrl?: string;
    projectorFileName?: string;
}

// LLM inference options
export interface InferenceOptions {
    temperature?: number;
    topP?: number;
    topK?: number;
    maxTokens?: number;
    repeatPenalty?: number;
    nPredict?: number;
    stop?: string[];
}

// Model response types
export interface GenerateTextResponse {
    text: string;
    tokensGenerated: number;
    timeTaken: number;
}

export interface StreamingToken {
    token: string;
    isComplete: boolean;
}

// Model loading states
export type ModelStatus = 'not_downloaded' | 'downloading' | 'ready' | 'loading' | 'loaded' | 'error';

export interface ModelState {
    status: ModelStatus;
    progress?: number; // 0-100 for downloads
    error?: string;
    modelPath?: string;
}

// Download progress
export interface DownloadProgress {
    bytesWritten: number;
    contentLength: number;
    progress: number; // 0-1
}

// Error types
export class ModelError extends Error {
    constructor(
        message: string,
        public code: string,
        public details?: any
    ) {
        super(message);
        this.name = 'ModelError';
    }
}
