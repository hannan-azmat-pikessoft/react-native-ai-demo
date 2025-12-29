import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ModelDownloader } from '../services/modelDownloader';
import { MODELS } from '../constants/models';
import { ModelConfig, DownloadProgress } from '../types/llm';

interface ModelDownloadState {
  isDownloaded: boolean;
  isDownloading: boolean;
  progress: number;
}

export function ModelSetupScreen() {
  const [modelStates, setModelStates] = useState<
    Record<string, ModelDownloadState>
  >({});
  const [availableSpace, setAvailableSpace] = useState<number>(0);

  useEffect(() => {
    checkModelStates();
    checkAvailableSpace();
  }, []);

  const checkModelStates = async () => {
    const states: Record<string, ModelDownloadState> = {};

    for (const [key, model] of Object.entries(MODELS)) {
      const isDownloaded = await ModelDownloader.isModelDownloaded(
        model.fileName,
      );
      states[key] = {
        isDownloaded,
        isDownloading: false,
        progress: 0,
      };
    }

    setModelStates(states);
  };

  const checkAvailableSpace = async () => {
    const space = await ModelDownloader.getAvailableSpace();
    setAvailableSpace(space);
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const handleDownload = async (modelKey: string, model: ModelConfig) => {
    // Check storage space
    const hasSpace = await ModelDownloader.hasEnoughSpace(model.fileSize);
    if (!hasSpace) {
      Alert.alert(
        'Insufficient Storage',
        `Not enough storage space to download ${
          model.name
        }. Need at least ${formatBytes(model.fileSize)}.`,
      );
      return;
    }

    setModelStates(prev => ({
      ...prev,
      [modelKey]: { ...prev[modelKey], isDownloading: true, progress: 0 },
    }));

    try {
      const onProgress = (progress: DownloadProgress) => {
        setModelStates(prev => ({
          ...prev,
          [modelKey]: { ...prev[modelKey], progress: progress.progress * 100 },
        }));
      };

      await ModelDownloader.downloadModel(model, onProgress);

      // Download projector if needed
      if (
        model.requiresProjector &&
        model.projectorUrl &&
        model.projectorFileName
      ) {
        await ModelDownloader.downloadProjector(
          model.projectorUrl,
          model.projectorFileName,
          onProgress,
        );
      }

      setModelStates(prev => ({
        ...prev,
        [modelKey]: { isDownloaded: true, isDownloading: false, progress: 100 },
      }));

      Alert.alert('Success', `${model.name} downloaded successfully!`);
      await checkAvailableSpace();
    } catch (error) {
      console.error('Download error:', error);
      setModelStates(prev => ({
        ...prev,
        [modelKey]: { ...prev[modelKey], isDownloading: false, progress: 0 },
      }));

      Alert.alert(
        'Download Failed',
        `Failed to download ${model.name}. Please try again.`,
      );
    }
  };

  const handleDelete = async (modelKey: string, model: ModelConfig) => {
    Alert.alert(
      'Delete Model',
      `Are you sure you want to delete ${model.name}? You'll need to download it again to use it.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await ModelDownloader.deleteModel(model.fileName);

              if (model.requiresProjector && model.projectorFileName) {
                await ModelDownloader.deleteModel(model.projectorFileName);
              }

              setModelStates(prev => ({
                ...prev,
                [modelKey]: {
                  isDownloaded: false,
                  isDownloading: false,
                  progress: 0,
                },
              }));

              Alert.alert('Success', `${model.name} deleted successfully!`);
              await checkAvailableSpace();
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert('Delete Failed', `Failed to delete ${model.name}.`);
            }
          },
        },
      ],
    );
  };

  const renderModelCard = (modelKey: string, model: ModelConfig) => {
    const state = modelStates[modelKey] || {
      isDownloaded: false,
      isDownloading: false,
      progress: 0,
    };

    return (
      <View key={modelKey} style={styles.modelCard}>
        <View style={styles.modelHeader}>
          <View style={styles.modelInfo}>
            <Text style={styles.modelName}>{model.name}</Text>
            <Text style={styles.modelDescription}>{model.description}</Text>
            <Text style={styles.modelSize}>{formatBytes(model.fileSize)}</Text>
            {model.type === 'vision' && (
              <Text style={styles.modelType}>🖼️ Vision + Language Model</Text>
            )}
          </View>
        </View>

        {state.isDownloading && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${state.progress}%` }]}
              />
            </View>
            <Text style={styles.progressText}>
              {Math.round(state.progress)}%
            </Text>
          </View>
        )}

        <View style={styles.actionContainer}>
          {state.isDownloaded ? (
            <>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>✓ Downloaded</Text>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(modelKey, model)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[
                styles.downloadButton,
                state.isDownloading && styles.downloadButtonDisabled,
              ]}
              onPress={() => handleDownload(modelKey, model)}
              disabled={state.isDownloading}
            >
              {state.isDownloading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.downloadButtonText}>Download</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Model Setup</Text>
        <Text style={styles.storageInfo}>
          Available: {formatBytes(availableSpace)}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Available Models</Text>
        <Text style={styles.sectionDescription}>
          Download models to use them on your device. Models run completely
          offline once downloaded.
        </Text>

        {Object.entries(MODELS).map(([key, model]) =>
          renderModelCard(key, model),
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  storageInfo: {
    fontSize: 14,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  modelCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modelHeader: {
    marginBottom: 12,
  },
  modelInfo: {
    flex: 1,
  },
  modelName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  modelDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  modelSize: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  modelType: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  downloadButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  downloadButtonDisabled: {
    backgroundColor: '#ccc',
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
