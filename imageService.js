import { config } from './config.js';
import { PollinationsProvider } from './providers/pollinations.js';
import { TogetherProvider } from './providers/together.js';
import { HuggingFaceProvider } from './providers/huggingface.js';
import { ReplicateProvider } from './providers/replicate.js';
import { StabilityProvider } from './providers/stability.js';

export class ImageGenerationService {
  constructor() {
    this.providers = {};
    this.initializeProviders();
  }

  initializeProviders() {
    // Pollinations is always available (no API key needed)
    this.providers.pollinations = new PollinationsProvider();
    
    if (config.togetherApiKey) {
      this.providers.together = new TogetherProvider(config.togetherApiKey);
    }
    
    if (config.huggingfaceApiKey) {
      this.providers.huggingface = new HuggingFaceProvider(config.huggingfaceApiKey);
    }
    
    if (config.replicateApiKey) {
      this.providers.replicate = new ReplicateProvider(config.replicateApiKey);
    }
    
    if (config.stabilityApiKey) {
      this.providers.stability = new StabilityProvider(config.stabilityApiKey);
    }
  }

  getAvailableProviders() {
    return Object.keys(this.providers).map(key => ({
      name: key,
      enabled: true,
      displayName: config.providers[key].name
    }));
  }

  async generateImages(prompt, options = {}) {
    const {
      provider = config.defaultProvider,
      numImages = 1,
      width = 1024,
      height = 1024,
      model,
      steps,
      negativePrompt = '',
      fallback = true
    } = options;

    // Validate number of images
    if (numImages > config.maxImagesPerRequest) {
      return {
        success: false,
        error: `Maximum ${config.maxImagesPerRequest} images per request`
      };
    }

    // Check if provider exists
    if (!this.providers[provider]) {
      if (!fallback) {
        return {
          success: false,
          error: `Provider '${provider}' not configured or invalid`
        };
      }
      
      // Try to use first available provider
      const availableProvider = Object.keys(this.providers)[0];
      if (!availableProvider) {
        return {
          success: false,
          error: 'No providers configured. Please add API keys to .env file'
        };
      }
      
      console.log(`Provider '${provider}' not available, using '${availableProvider}' instead`);
      return this.generateImages(prompt, { ...options, provider: availableProvider, fallback: false });
    }

    // Generate images
    try {
      const result = await this.providers[provider].generateImages(prompt, {
        numImages,
        width,
        height,
        model,
        steps,
        negativePrompt
      });

      if (!result.success && fallback) {
        // Try next available provider
        const otherProviders = Object.keys(this.providers).filter(p => p !== provider);
        if (otherProviders.length > 0) {
          console.log(`Provider '${provider}' failed, trying '${otherProviders[0]}'`);
          return this.generateImages(prompt, { 
            ...options, 
            provider: otherProviders[0], 
            fallback: false 
          });
        }
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generateBatch(prompts, options = {}) {
    const results = await Promise.all(
      prompts.map(prompt => this.generateImages(prompt, options))
    );

    return {
      success: results.every(r => r.success),
      results,
      totalImages: results.reduce((sum, r) => sum + (r.images?.length || 0), 0)
    };
  }
}
