import RNFS from 'react-native-fs';
import { ModelConfig, DownloadProgress, ModelError } from '../types/llm';

export class ModelDownloader {
    private static readonly MODELS_DIR = `${RNFS.DocumentDirectoryPath}/models`;

    /**
     * Ensure models directory exists
     */
    static async ensureModelsDirectory(): Promise<void> {
        const exists = await RNFS.exists(this.MODELS_DIR);
        if (!exists) {
            await RNFS.mkdir(this.MODELS_DIR);
        }
    }

    /**
     * Get full path for a model file
     */
    static getModelPath(fileName: string): string {
        return `${this.MODELS_DIR}/${fileName}`;
    }

    /**
     * Check if a model file exists
     */
    static async isModelDownloaded(fileName: string): Promise<boolean> {
        try {
            const path = this.getModelPath(fileName);
            const exists = await RNFS.exists(path);
            return exists;
        } catch (error) {
            console.error('Error checking model:', error);
            return false;
        }
    }

    /**
     * Download a model from Hugging Face
     */
    static async downloadModel(
        modelConfig: ModelConfig,
        onProgress?: (progress: DownloadProgress) => void
    ): Promise<string> {
        try {
            await this.ensureModelsDirectory();

            const toFile = this.getModelPath(modelConfig.fileName);

            // Check if model already exists
            const exists = await this.isModelDownloaded(modelConfig.fileName);
            if (exists) {
                console.log(`Model ${modelConfig.fileName} already exists`);
                return toFile;
            }

            console.log(`Downloading model from: ${modelConfig.downloadUrl}`);
            console.log(`Saving to: ${toFile}`);

            const downloadResult = RNFS.downloadFile({
                fromUrl: modelConfig.downloadUrl,
                toFile,
                progressDivider: 50, // Update progress every 2%
                begin: (res) => {
                    console.log('Download started:', res);
                },
                progress: (res) => {
                    const progress: DownloadProgress = {
                        bytesWritten: res.bytesWritten,
                        contentLength: res.contentLength,
                        progress: res.bytesWritten / res.contentLength,
                    };
                    onProgress?.(progress);
                },
            });

            const result = await downloadResult.promise;

            if (result.statusCode === 200) {
                console.log(`Model downloaded successfully: ${modelConfig.fileName}`);
                return toFile;
            } else {
                throw new ModelError(
                    `Failed to download model: HTTP ${result.statusCode}`,
                    'DOWNLOAD_FAILED',
                    { statusCode: result.statusCode }
                );
            }
        } catch (error) {
            console.error('Error downloading model:', error);
            throw new ModelError(
                `Failed to download model: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'DOWNLOAD_ERROR',
                error
            );
        }
    }

    /**
     * Download multimodal projector for vision models
     */
    static async downloadProjector(
        projectorUrl: string,
        projectorFileName: string,
        onProgress?: (progress: DownloadProgress) => void
    ): Promise<string> {
        try {
            await this.ensureModelsDirectory();

            const toFile = this.getModelPath(projectorFileName);

            // Check if projector already exists
            const exists = await RNFS.exists(toFile);
            if (exists) {
                console.log(`Projector ${projectorFileName} already exists`);
                return toFile;
            }

            console.log(`Downloading projector from: ${projectorUrl}`);

            const downloadResult = RNFS.downloadFile({
                fromUrl: projectorUrl,
                toFile,
                progressDivider: 50,
                progress: (res) => {
                    const progress: DownloadProgress = {
                        bytesWritten: res.bytesWritten,
                        contentLength: res.contentLength,
                        progress: res.bytesWritten / res.contentLength,
                    };
                    onProgress?.(progress);
                },
            });

            const result = await downloadResult.promise;

            if (result.statusCode === 200) {
                console.log(`Projector downloaded successfully: ${projectorFileName}`);
                return toFile;
            } else {
                throw new ModelError(
                    `Failed to download projector: HTTP ${result.statusCode}`,
                    'DOWNLOAD_FAILED',
                    { statusCode: result.statusCode }
                );
            }
        } catch (error) {
            throw new ModelError(
                `Failed to download projector: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'DOWNLOAD_ERROR',
                error
            );
        }
    }

    /**
     * Delete a model file
     */
    static async deleteModel(fileName: string): Promise<void> {
        try {
            const path = this.getModelPath(fileName);
            const exists = await RNFS.exists(path);

            if (exists) {
                await RNFS.unlink(path);
                console.log(`Deleted model: ${fileName}`);
            }
        } catch (error) {
            throw new ModelError(
                `Failed to delete model: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'DELETE_ERROR',
                error
            );
        }
    }

    /**
     * Get available storage space
     */
    static async getAvailableSpace(): Promise<number> {
        try {
            const freeSpace = await RNFS.getFSInfo();
            return freeSpace.freeSpace;
        } catch (error) {
            console.error('Error getting free space:', error);
            return 0;
        }
    }

    /**
     * Check if there's enough space to download a model
     */
    static async hasEnoughSpace(requiredBytes: number): Promise<boolean> {
        const available = await this.getAvailableSpace();
        // Add 10% buffer
        return available > requiredBytes * 1.1;
    }
}
