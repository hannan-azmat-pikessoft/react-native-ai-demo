# React Native AI Demo - On-Device LLM

A React Native application demonstrating on-device Large Language Model (LLM) inference using **llama.rn** with **Llama 3.2 3B** and **SmolVLM2** models in GGUF format.

## Features

✅ **On-Device AI**: Complete privacy - all inference runs locally on your device  
✅ **Offline Capable**: Works without internet connection once models are downloaded  
✅ **Llama 3.2 3B**: Fast 3B parameter model for text generation  
✅ **SmolVLM2** (Coming Soon): Vision-language model for image understanding  
✅ **Chat Interface**: Real-time streaming responses  
✅ **Model Management**: Easy download and setup of GGUF models

## Prerequisites

- Node.js >= 20
- React Native development environment
  - For iOS: Xcode 15+, iOS 15.1+ device or simulator
  - For Android: Android Studio, Android 8.0+ (API 26+) device or emulator
- CocoaPods (for iOS)

## Installation

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **iOS Setup**

   ```bash
   cd ios && pod install && cd ..
   ```

3. **Run the App**

   For iOS:

   ```bash
   npm run ios
   ```

   For Android:

   ```bash
   npm run android
   ```

## Getting Started

1. **Download Models**

   - Open the app
   - Navigate to the "Models" tab
   - Tap "Download" on Llama 3.2 3B (~2GB download)
   - Wait for the download to complete

2. **Start Chatting**
   - Navigate to the "Chat" tab
   - The model will automatically load
   - Start typing your questions!

## Models

### Llama 3.2 3B Instruct (Q4_K_M)

- **Size**: ~2GB
- **Type**: Text generation
- **Use Case**: Fast conversational AI
- **Source**: [hugging-quants/Llama-3.2-3B-Instruct-Q4_K_M-GGUF](https://huggingface.co/hugging-quants/Llama-3.2-3B-Instruct-Q4_K_M-GGUF)

### SmolVLM2 2.2B Instruct (Q4_K_M) - Coming Soon

- **Size**: ~1.5GB
- **Type**: Vision + Language
- **Use Case**: Image understanding and captioning
- **Source**: [ggml-org/SmolVLM2-2.2B-Instruct-GGUF](https://huggingface.co/ggml-org/SmolVLM2-2.2B-Instruct-GGUF)

## Project Structure

```
src/
├── constants/
│   └── models.ts          # Model configurations and URLs
├── hooks/
│   └── useLlama.ts        # React hook for LLM integration
├── screens/
│   ├── ChatScreen.tsx     # Chat interface
│   └── ModelSetupScreen.tsx   # Model download management
├── services/
│   ├── llm.ts             # LLM service (model loading, inference)
│   └── modelDownloader.ts # Model download service
└── types/
    └── llm.ts             # TypeScript type definitions
```

## Performance

- **Model Load Time**: 5-15 seconds (varies by device)
- **Inference Speed**: Depends on device hardware
  - Flagship devices: Fast, ~10-20 tokens/sec
  - Mid-range devices: Moderate, ~5-10 tokens/sec
- **Memory Usage**: ~2-3GB while model is loaded

## Troubleshooting

### "Not Ready" Status

- Ensure you've downloaded the model from the Models tab
- Try restarting the app

### Slow Performance

- Close other apps to free up memory
- Consider using a more powerful device
- The Q4_K_M quantization is already optimized for mobile

### Download Failed

- Check your internet connection
- Ensure you have enough storage space (need ~4GB free for both models)
- Try downloading again

## Technical Stack

- **React Native 0.81.5** (New Architecture enabled)
- **llama.rn 0.3.4** - React Native bindings for llama.cpp
- **react-native-fs** - File system access
- **React Navigation** - Screen navigation
- **TypeScript** - Type safety

## License

MIT

## Acknowledgments

- [llama.rn](https://github.com/mybigday/llama.rn) - React Native LLM inference
- [llama.cpp](https://github.com/ggerganov/llama.cpp) - Efficient LLM inference
- [Hugging Face](https://huggingface.co/) - Model hosting
