import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { ImageGenerationService } from './imageService.js';

const app = express();
const imageService = new ImageGenerationService();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    availableProviders: imageService.getAvailableProviders(),
    maxImagesPerRequest: config.maxImagesPerRequest
  });
});

// Get available providers
app.get('/api/providers', (req, res) => {
  res.json({
    providers: imageService.getAvailableProviders(),
    default: config.defaultProvider
  });
});

// Generate single or multiple images from one prompt
app.post('/api/generate', async (req, res) => {
  try {
    const {
      prompt,
      provider,
      numImages = 1,
      width = 1024,
      height = 1024,
      model,
      steps,
      negativePrompt,
      fallback = true
    } = req.body;

    if (!prompt) {
      return res.status(400).json({ 
        success: false, 
        error: 'Prompt is required' 
      });
    }

    const result = await imageService.generateImages(prompt, {
      provider,
      numImages,
      width,
      height,
      model,
      steps,
      negativePrompt,
      fallback
    });

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Generate images from multiple prompts (batch)
app.post('/api/generate/batch', async (req, res) => {
  try {
    const {
      prompts,
      provider,
      numImages = 1,
      width = 1024,
      height = 1024,
      model,
      steps,
      negativePrompt,
      fallback = true
    } = req.body;

    if (!prompts || !Array.isArray(prompts) || prompts.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Prompts array is required' 
      });
    }

    if (prompts.length > 10) {
      return res.status(400).json({ 
        success: false, 
        error: 'Maximum 10 prompts per batch request' 
      });
    }

    const result = await imageService.generateBatch(prompts, {
      provider,
      numImages,
      width,
      height,
      model,
      steps,
      negativePrompt,
      fallback
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Quick generate endpoint (simplified)
app.post('/api/quick', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ 
        success: false, 
        error: 'Prompt is required' 
      });
    }

    const result = await imageService.generateImages(prompt, {
      numImages: 1,
      width: 1024,
      height: 1024
    });

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Start server
app.listen(config.port, () => {
  console.log(`🚀 Image Generation API running on port ${config.port}`);
  console.log(`📊 Available providers:`, imageService.getAvailableProviders().map(p => p.name).join(', ') || 'None');
  console.log(`⚙️  Default provider: ${config.defaultProvider}`);
  console.log(`📸 Max images per request: ${config.maxImagesPerRequest}`);
  console.log(`\n💡 Web UI: http://localhost:${config.port}`);
  console.log(`💡 API Endpoint: http://localhost:${config.port}/api/generate`);
});

export default app;
