import { useState, useCallback, useEffect } from 'react';
import { ModelState, InferenceOptions, ModelError } from '../types/llm';
import { LLMService } from '../services/llm';
import { ModelDownloader } from '../services/modelDownloader';
import { LLAMA_CHAT_TEMPLATE } from '../constants/models';

export function useLlama(modelPath?: string) {
    const [modelState, setModelState] = useState<ModelState>({
        status: 'not_downloaded',
    });
    const [isGenerating, setIsGenerating] = useState(false);
    const [response, setResponse] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    // Check if model is downloaded
    useEffect(() => {
        const checkModel = async () => {
            if (!modelPath) return;

            try {
                const fileName = modelPath.split('/').pop() || '';
                const isDownloaded = await ModelDownloader.isModelDownloaded(fileName);

                setModelState({
                    status: isDownloaded ? 'ready' : 'not_downloaded',
                    modelPath: isDownloaded ? ModelDownloader.getModelPath(fileName) : undefined,
                });
            } catch (err) {
                console.error('Error checking model:', err);
            }
        };

        checkModel();
    }, [modelPath]);

    // Load model
    const loadModel = useCallback(async (path: string) => {
        try {
            setModelState(prev => ({ ...prev, status: 'loading', error: undefined }));
            setError(null);

            await LLMService.loadModel(path);

            setModelState({
                status: 'loaded',
                modelPath: path,
            });
        } catch (err) {
            const errorMessage = err instanceof ModelError ? err.message : 'Failed to load model';
            setModelState(prev => ({
                ...prev,
                status: 'error',
                error: errorMessage,
            }));
            setError(errorMessage);
        }
    }, []);

    // Generate text
    const generateText = useCallback(
        async (prompt: string, options?: InferenceOptions) => {
            try {
                setIsGenerating(true);
                setResponse('');
                setError(null);

                const formattedPrompt = LLAMA_CHAT_TEMPLATE.replace('{prompt}', prompt);
                const result = await LLMService.generateText(formattedPrompt, options);

                setResponse(result.text);
                return result;
            } catch (err) {
                const errorMessage = err instanceof ModelError ? err.message : 'Failed to generate text';
                setError(errorMessage);
                throw err;
            } finally {
                setIsGenerating(false);
            }
        },
        []
    );

    // Stream text generation
    const streamText = useCallback(
        async (prompt: string, options?: InferenceOptions) => {
            try {
                setIsGenerating(true);
                setResponse('');
                setError(null);

                const formattedPrompt = LLAMA_CHAT_TEMPLATE.replace('{prompt}', prompt);
                let fullText = '';

                for await (const token of LLMService.streamText(formattedPrompt, options)) {
                    fullText += token;
                    setResponse(fullText);
                }

                return fullText;
            } catch (err) {
                const errorMessage = err instanceof ModelError ? err.message : 'Failed to stream text';
                setError(errorMessage);
                throw err;
            } finally {
                setIsGenerating(false);
            }
        },
        []
    );

    // Stop generation
    const stopGeneration = useCallback(async () => {
        try {
            await LLMService.stopGeneration();
            setIsGenerating(false);
        } catch (err) {
            console.error('Error stopping generation:', err);
        }
    }, []);

    // Release model
    const releaseModel = useCallback(async () => {
        try {
            await LLMService.releaseModel();
            setModelState(prev => ({ ...prev, status: 'ready' }));
        } catch (err) {
            console.error('Error releasing model:', err);
        }
    }, []);

    return {
        modelState,
        isGenerating,
        response,
        error,
        loadModel,
        generateText,
        streamText,
        stopGeneration,
        releaseModel,
    };
}
