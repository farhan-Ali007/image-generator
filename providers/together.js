import axios from 'axios';

export class TogetherProvider {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.together.xyz/v1/images/generations';
  }

  async generateImages(prompt, options = {}) {
    const {
      model = 'black-forest-labs/FLUX.1-schnell-Free',
      numImages = 1,
      width = 1024,
      height = 1024,
      steps = 4,
      negativePrompt = ''
    } = options;

    try {
      const response = await axios.post(
        this.baseUrl,
        {
          model,
          prompt,
          width,
          height,
          steps,
          n: numImages,
          ...(negativePrompt && { negative_prompt: negativePrompt })
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        provider: 'together',
        images: response.data.data.map(img => ({
          url: img.url,
          b64_json: img.b64_json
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
        provider: 'together',
        error: error.response?.data?.error || error.message
      };
    }
  }
}
