import axios from 'axios';

export class PollinationsProvider {
  constructor() {
    this.baseUrl = 'https://image.pollinations.ai/prompt';
  }

  async generateImages(prompt, options = {}) {
    const {
      numImages = 1,
      width = 1024,
      height = 1024,
      model = 'flux-realism',
      negativePrompt = ''
    } = options;

    try {
      const images = [];
      
      // Pollinations generates images via URL - use direct URL approach for speed
      for (let i = 0; i < numImages; i++) {
        // Add random seed for different images
        const seed = Math.floor(Math.random() * 1000000);
        
        // Build the URL with parameters for maximum quality
        const encodedPrompt = encodeURIComponent(prompt);
        const imageUrl = `${this.baseUrl}/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&model=${model}&nologo=true&enhance=true&private=true`;
        
        console.log(`Generating image ${i + 1}/${numImages} with Pollinations...`);
        
        // For Pollinations, we can just return the URL directly
        // The image will be generated when accessed
        // Only fetch if we need base64
        try {
          const response = await axios.get(imageUrl, {
            responseType: 'arraybuffer',
            timeout: 90000, // 90 second timeout
            headers: {
              'Accept': 'image/*',
              'User-Agent': 'Mozilla/5.0'
            },
            maxRedirects: 5
          });

          // Convert to base64
          const base64Image = Buffer.from(response.data).toString('base64');
          
          images.push({
            url: imageUrl,
            b64_json: base64Image
          });
          
          console.log(`Image ${i + 1}/${numImages} generated successfully`);
        } catch (error) {
          console.error(`Failed to fetch image ${i + 1}:`, error.message);
          // If fetch fails, still provide the URL
          images.push({
            url: imageUrl,
            b64_json: null
          });
        }
        
        // Add small delay between requests to avoid rate limiting
        if (i < numImages - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      return {
        success: true,
        provider: 'pollinations',
        images,
        metadata: {
          model,
          prompt,
          numImages
        }
      };
    } catch (error) {
      console.error('Pollinations error:', error.message);
      return {
        success: false,
        provider: 'pollinations',
        error: error.response?.statusText || error.message || 'Failed to generate image'
      };
    }
  }
}
