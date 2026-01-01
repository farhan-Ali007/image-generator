import axios from 'axios';

export class HuggingFaceProvider {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api-inference.huggingface.co/models';
  }

  async generateImages(prompt, options = {}) {
    const {
      model = 'stabilityai/stable-diffusion-2-1',
      numImages = 1,
      width = 768,
      height = 768,
      negativePrompt = '',
      steps = 50,
      guidance_scale = 7.5
    } = options;

    try {
      const images = [];
      
      // HuggingFace generates one image at a time, so we batch them
      for (let i = 0; i < numImages; i++) {
        const response = await axios.post(
          `${this.baseUrl}/${model}`,
          {
            inputs: prompt,
            parameters: {
              num_inference_steps: steps,
              guidance_scale: guidance_scale,
              width: width,
              height: height,
              ...(negativePrompt && { negative_prompt: negativePrompt })
            }
          },
          {
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json'
            },
            responseType: 'arraybuffer',
            timeout: 120000
          }
        );

        // Convert to base64
        const base64Image = Buffer.from(response.data, 'binary').toString('base64');
        images.push({
          b64_json: base64Image,
          url: null // HuggingFace returns binary, not URLs
        });
      }

      return {
        success: true,
        provider: 'huggingface',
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
        provider: 'huggingface',
        error: error.response?.data?.error || error.message
      };
    }
  }
}
