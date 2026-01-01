import Replicate from 'replicate';

export class ReplicateProvider {
  constructor(apiKey) {
    this.client = new Replicate({
      auth: apiKey,
    });
  }

  async generateImages(prompt, options = {}) {
    const {
      model = 'black-forest-labs/flux-pro',
      numImages = 1,
      width = 1024,
      height = 1024,
      negativePrompt = 'ugly, blurry, low quality'
    } = options;

    try {
      // Different models have different input formats
      let input = {
        prompt,
        width,
        height,
      };

      // Flux models configuration
      if (model.includes('flux')) {
        input = {
          prompt,
          width,
          height,
          num_outputs: numImages,
          aspect_ratio: `${width}:${height}`,
          output_format: 'png',
          output_quality: 100,
          safety_tolerance: 2,
          prompt_upsampling: true
        };
      } 
      // SDXL configuration
      else if (model.includes('sdxl') || model.includes('stability')) {
        input = {
          prompt,
          width,
          height,
          num_outputs: numImages,
          negative_prompt: negativePrompt,
          num_inference_steps: 50,
          guidance_scale: 7.5,
          scheduler: 'DPMSolverMultistep',
          refine: 'expert_ensemble_refiner',
          high_noise_frac: 0.8
        };
      }
      // Other models (RealVis, Playground, etc)
      else {
        input = {
          prompt,
          width,
          height,
          num_outputs: numImages,
          negative_prompt: negativePrompt
        };
      }

      const output = await this.client.run(model, { input });

      // Replicate returns array of image URLs
      const images = (Array.isArray(output) ? output : [output]).map(url => ({
        url,
        b64_json: null
      }));

      return {
        success: true,
        provider: 'replicate',
        images,
        metadata: {
          model,
          prompt,
          numImages
        }
      };
    } catch (error) {
      return {
        success: false,
        provider: 'replicate',
        error: error.message
      };
    }
  }
}
