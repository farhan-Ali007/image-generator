// Simple client example for testing the API

import axios from 'axios';
import fs from 'fs';

const API_URL = 'http://localhost:3000';

// Example 1: Generate a single image
async function generateSingleImage() {
  console.log('🎨 Generating single image...\n');
  
  try {
    const response = await axios.post(`${API_URL}/api/generate`, {
      prompt: 'a beautiful sunset over mountains with vibrant colors',
      numImages: 1,
      width: 1024,
      height: 1024
    });

    console.log('✅ Success!');
    console.log('Provider:', response.data.provider);
    console.log('Images generated:', response.data.images.length);
    console.log('Image URL:', response.data.images[0].url || 'Base64 encoded');
    
    // Save base64 image if available
    if (response.data.images[0].b64_json) {
      const imageBuffer = Buffer.from(response.data.images[0].b64_json, 'base64');
      fs.writeFileSync('output-single.png', imageBuffer);
      console.log('💾 Saved to output-single.png');
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 2: Generate multiple images
async function generateMultipleImages() {
  console.log('\n🎨 Generating multiple images...\n');
  
  try {
    const response = await axios.post(`${API_URL}/api/generate`, {
      prompt: 'a cute cat in different poses',
      numImages: 3,
      width: 1024,
      height: 1024,
      negativePrompt: 'blurry, low quality'
    });

    console.log('✅ Success!');
    console.log('Provider:', response.data.provider);
    console.log('Images generated:', response.data.images.length);
    
    // Save all images
    response.data.images.forEach((img, index) => {
      if (img.b64_json) {
        const imageBuffer = Buffer.from(img.b64_json, 'base64');
        fs.writeFileSync(`output-multi-${index + 1}.png`, imageBuffer);
        console.log(`💾 Saved to output-multi-${index + 1}.png`);
      } else if (img.url) {
        console.log(`🔗 Image ${index + 1} URL:`, img.url);
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 3: Batch generation with multiple prompts
async function generateBatch() {
  console.log('\n🎨 Generating batch images...\n');
  
  try {
    const response = await axios.post(`${API_URL}/api/generate/batch`, {
      prompts: [
        'a red sports car on a mountain road',
        'a blue ocean wave crashing on beach',
        'a green forest with sunlight filtering through trees'
      ],
      numImages: 1,
      width: 1024,
      height: 1024
    });

    console.log('✅ Success!');
    console.log('Total images generated:', response.data.totalImages);
    
    response.data.results.forEach((result, index) => {
      if (result.success) {
        console.log(`\nPrompt ${index + 1}: Success`);
        console.log('Provider:', result.provider);
        
        result.images.forEach((img, imgIndex) => {
          if (img.b64_json) {
            const imageBuffer = Buffer.from(img.b64_json, 'base64');
            const filename = `output-batch-${index + 1}-${imgIndex + 1}.png`;
            fs.writeFileSync(filename, imageBuffer);
            console.log(`💾 Saved to ${filename}`);
          } else if (img.url) {
            console.log(`🔗 Image URL:`, img.url);
          }
        });
      } else {
        console.log(`\nPrompt ${index + 1}: Failed - ${result.error}`);
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 4: Quick generate (simplified API)
async function quickGenerate() {
  console.log('\n🎨 Quick generate...\n');
  
  try {
    const response = await axios.post(`${API_URL}/api/quick`, {
      prompt: 'a magical wizard casting a spell'
    });

    console.log('✅ Success!');
    console.log('Provider:', response.data.provider);
    console.log('Image URL:', response.data.images[0].url || 'Base64 encoded');
    
    if (response.data.images[0].b64_json) {
      const imageBuffer = Buffer.from(response.data.images[0].b64_json, 'base64');
      fs.writeFileSync('output-quick.png', imageBuffer);
      console.log('💾 Saved to output-quick.png');
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Example 5: Check health and available providers
async function checkHealth() {
  console.log('🏥 Checking API health...\n');
  
  try {
    const response = await axios.get(`${API_URL}/health`);
    
    console.log('✅ API Status:', response.data.status);
    console.log('Available Providers:', response.data.availableProviders.map(p => p.name).join(', '));
    console.log('Max images per request:', response.data.maxImagesPerRequest);
    
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Make sure the server is running: npm start');
  }
}

// Run examples
async function runExamples() {
  console.log('🚀 Starting Image Generation Examples\n');
  console.log('=' .repeat(50));
  
  // Check health first
  await checkHealth();
  
  // Uncomment the examples you want to run:
  
  // await generateSingleImage();
  // await generateMultipleImages();
  // await generateBatch();
  // await quickGenerate();
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ Examples completed!\n');
}

// Run if executed directly
runExamples();
