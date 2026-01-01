import axios from 'axios';
import FormData from 'form-data';

export class StabilityProvider {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.stability.ai/v1/generation';
  }

  async generateImages(prompt, options = {}) {
    const {
      model = 'stable-diffusion-xl-1024-v1-0',
      numImages = 1,
      width = 1024,
      height = 1024,
      steps = 30,
      negativePrompt = ''
    } = options;

    try {
      const formData = new FormData();
      formData.append('text_prompts[0][text]', prompt);
      formData.append('text_prompts[0][weight]', '1');
      
      if (negativePrompt) {
        formData.append('text_prompts[1][text]', negativePrompt);
        formData.append('text_prompts[1][weight]', '-1');
      }
      
      formData.append('samples', numImages.toString());
      formData.append('width', width.toString());
      formData.append('height', height.toString());
      formData.append('steps', steps.toString());

      const response = await axios.post(
        `${this.baseUrl}/${model}/text-to-image`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            'Authorization': `Bearer ${this.apiKey}`,
            'Accept': 'application/json'
          }
        }
      );

      return {
        success: true,
        provider: 'stability',
        images: response.data.artifacts.map(artifact => ({
          b64_json: artifact.base64,
          url: null
        })),
        metadata: {
          model,
          prompt,
          numImages
        }
      };
    } catch (error) {
      return {
        success: false,
        provider: 'stability',
        error: error.response?.data?.message || error.message
      };
    }
  }
}
