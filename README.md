# 🎨 Fast Image Generation API

A powerful Node.js API for generating AI images without watermarks using multiple providers (Together AI, Hugging Face, Replicate, Stability AI).

## ✨ Features

- ✅ **Multiple Providers** - Automatic fallback between providers
- ✅ **Batch Generation** - Generate multiple images at once
- ✅ **No Watermarks** - Using open-source models
- ✅ **Fast & Scalable** - Async processing with concurrent requests
- ✅ **Free Tier Available** - Start with free credits/tiers
- ✅ **Easy Integration** - Simple REST API

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env` and add your API keys:

```bash
cp .env.example .env
```

Edit `.env` and add at least one API key:

```env
# Recommended: Together AI (Get $25 free credits)
TOGETHER_API_KEY=your_key_here

# OR Hugging Face (Free tier available)
HUGGINGFACE_API_KEY=your_key_here
```

### 3. Get API Keys

#### Together AI (Recommended - $25 Free Credits)
1. Visit: https://api.together.xyz/
2. Sign up and get $25 free credits
3. Copy your API key to `.env`

#### Hugging Face (Free Tier)
1. Visit: https://huggingface.co/settings/tokens
2. Create a new token
3. Copy to `.env`

#### Replicate (Pay-as-you-go)
1. Visit: https://replicate.com/account/api-tokens
2. Create API token

#### Stability AI (Paid)
1. Visit: https://platform.stability.ai/
2. Get API key

### 4. Start the Server

```bash
npm start
```

Or with auto-reload during development:

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## 📖 API Endpoints

### Health Check

```bash
GET /health
```

Response:
```json
{
  "status": "ok",
  "availableProviders": [...],
  "maxImagesPerRequest": 4
}
```

### Generate Images

```bash
POST /api/generate
```

**Request Body:**
```json
{
  "prompt": "a beautiful sunset over mountains",
  "numImages": 2,
  "width": 1024,
  "height": 1024,
  "provider": "together",
  "negativePrompt": "blurry, low quality"
}
```

**Response:**
```json
{
  "success": true,
  "provider": "together",
  "images": [
    {
      "url": "https://...",
      "b64_json": "base64_string_here"
    }
  ],
  "metadata": {
    "model": "FLUX.1-schnell-Free",
    "prompt": "...",
    "numImages": 2
  }
}
```

### Quick Generate (Simplified)

```bash
POST /api/quick
```

**Request Body:**
```json
{
  "prompt": "a cat in space"
}
```

### Batch Generation

Generate images from multiple prompts at once:

```bash
POST /api/generate/batch
```

**Request Body:**
```json
{
  "prompts": [
    "a red car",
    "a blue house",
    "a green tree"
  ],
  "numImages": 1,
  "provider": "together"
}
```

**Response:**
```json
{
  "success": true,
  "results": [...],
  "totalImages": 3
}
```

### Get Available Providers

```bash
GET /api/providers
```

## 💡 Usage Examples

### cURL

```bash
# Quick generate
curl -X POST http://localhost:3000/api/quick \
  -H "Content-Type: application/json" \
  -d '{"prompt": "a beautiful landscape"}'

# Generate multiple images
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "a futuristic city",
    "numImages": 3,
    "width": 1024,
    "height": 1024
  }'

# Batch generation
curl -X POST http://localhost:3000/api/generate/batch \
  -H "Content-Type: application/json" \
  -d '{
    "prompts": ["cat", "dog", "bird"],
    "numImages": 2
  }'
```

### JavaScript/Fetch

```javascript
// Generate single image
const response = await fetch('http://localhost:3000/api/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    prompt: 'a beautiful sunset',
    numImages: 2,
    width: 1024,
    height: 1024
  })
});

const result = await response.json();
console.log(result.images);
```

### Python

```python
import requests

response = requests.post('http://localhost:3000/api/generate', json={
    'prompt': 'a mountain landscape',
    'numImages': 2,
    'width': 1024,
    'height': 1024
})

result = response.json()
print(result['images'])
```

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `TOGETHER_API_KEY` | Together AI API key | - |
| `HUGGINGFACE_API_KEY` | Hugging Face API key | - |
| `REPLICATE_API_KEY` | Replicate API key | - |
| `STABILITY_API_KEY` | Stability AI API key | - |
| `DEFAULT_PROVIDER` | Default provider to use | together |
| `MAX_IMAGES_PER_REQUEST` | Max images per request | 4 |

### Provider Options

| Provider | Free Tier | Speed | Quality | Cost |
|----------|-----------|-------|---------|------|
| **Together AI** | $25 credits | ⚡⚡⚡ Fast | ⭐⭐⭐ High | ~$0.0002/img |
| **Hugging Face** | ✅ Yes (limited) | ⚡⚡ Medium | ⭐⭐ Good | Free tier |
| **Replicate** | ❌ No | ⚡⚡⚡ Fast | ⭐⭐⭐ High | ~$0.002/img |
| **Stability AI** | ❌ No | ⚡⚡ Medium | ⭐⭐⭐⭐ Excellent | ~$0.002/img |

## 🎯 Advanced Features

### Automatic Fallback

If a provider fails, the API automatically tries the next available provider:

```json
{
  "prompt": "a cat",
  "provider": "together",
  "fallback": true
}
```

### Negative Prompts

Improve image quality by specifying what you don't want:

```json
{
  "prompt": "a beautiful portrait",
  "negativePrompt": "blurry, distorted, low quality, watermark"
}
```

### Custom Models

Specify different models per provider:

```json
{
  "prompt": "a landscape",
  "provider": "together",
  "model": "black-forest-labs/FLUX.1-schnell"
}
```

## 🔧 Troubleshooting

### No providers configured

Make sure you have at least one API key in your `.env` file.

### Rate limits

Free tiers have rate limits. Consider:
- Using multiple providers
- Upgrading to paid tier
- Adding delay between requests

### Image quality

Try:
- Increasing `steps` parameter (if supported)
- Using negative prompts
- Switching to quality models
- Using higher resolution

## 📊 Cost Comparison

Based on 1000 images (1024x1024):

- **Together AI**: ~$0.20 (with free credits: FREE for first 125,000 images!)
- **Hugging Face**: FREE (limited requests/day)
- **Replicate**: ~$2.00
- **Stability AI**: ~$2.00

## 🚀 Deployment

### Deploy to Production

1. Set production environment variables
2. Use a process manager (PM2):

```bash
npm install -g pm2
pm2 start server.js --name image-api
```

3. Setup reverse proxy (nginx)
4. Enable HTTPS

## 📝 License

MIT

## 🤝 Contributing

Pull requests welcome!

---

**Happy generating! 🎨✨**
