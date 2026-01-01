import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  
  // API Keys
  togetherApiKey: process.env.TOGETHER_API_KEY,
  huggingfaceApiKey: process.env.HUGGINGFACE_API_KEY,
  replicateApiKey: process.env.REPLICATE_API_KEY,
  stabilityApiKey: process.env.STABILITY_API_KEY,
  
  // Settings
  defaultProvider: process.env.DEFAULT_PROVIDER || 'replicate',
  maxImagesPerRequest: parseInt(process.env.MAX_IMAGES_PER_REQUEST) || 6,
  
  // Provider configurations
  providers: {
    pollinations: {
      name: 'Pollinations AI',
      enabled: true, // Always enabled, no API key needed
      models: {
        default: 'flux-realism',
        fast: 'turbo',
        quality: 'flux-realism',
        anime: 'flux-anime',
        pro: 'flux-pro'
      }
    },
    together: {
      name: 'Together AI',
      enabled: !!process.env.TOGETHER_API_KEY,
      models: {
        default: 'black-forest-labs/FLUX.1-schnell-Free',
        fast: 'black-forest-labs/FLUX.1-schnell-Free',
        quality: 'black-forest-labs/FLUX.1-schnell'
      }
    },
    huggingface: {
      name: 'Hugging Face',
      enabled: !!process.env.HUGGINGFACE_API_KEY,
      models: {
        default: 'stabilityai/stable-diffusion-2-1',
        fast: 'runwayml/stable-diffusion-v1-5',
        quality: 'stabilityai/stable-diffusion-2-1',
        artistic: 'prompthero/openjourney'
      }
    },
    replicate: {
      name: 'Replicate',
      enabled: !!process.env.REPLICATE_API_KEY,
      models: {
        default: 'black-forest-labs/flux-pro',
        fast: 'black-forest-labs/flux-schnell',
        quality: 'black-forest-labs/flux-pro',
        dev: 'black-forest-labs/flux-dev',
        sdxl: 'stability-ai/sdxl'
      }
    },
    stability: {
      name: 'Stability AI',
      enabled: !!process.env.STABILITY_API_KEY,
      models: {
        default: 'stable-diffusion-xl-1024-v1-0',
        fast: 'stable-diffusion-v1-6',
        quality: 'stable-diffusion-xl-1024-v1-0'
      }
    }
  }
};
