# Image Enhancement API

Enhances images using Cloudinary and caches results.

## Setup

Env variables:
- `CLOUDINARY_CLOUD_NAME`: found on the dashboard

## Endpoints

### POST /images/enhance

Enhance and cache a single image.

**Auth:** Required

**Request:**
```json
{ "imageUrl": "https://example.com/image.jpg" }
```

**Response:**
```json
{
  "enhancedImageUrl": "https://.../enhanced/abc123.jpg",
  "originalImageUrl": "https://example.com/image.jpg"
}
```

## Listings Integration

`GET /listings/{id}` automatically returns enhanced images if cached, otherwise originals.

Generate enhanced images with `POST /images/enhance`, then listings will use them automatically.

