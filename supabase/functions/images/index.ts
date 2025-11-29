import { enhanceImage } from './handlers/enhanceImage.ts';
import { listGeminiModels } from './handlers/listModels.ts';
import { authenticateUser } from '../utils/auth.ts';
import { JSON_HEADERS } from '../utils/constants.ts';

export const handler = async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: JSON_HEADERS
        });
    }

    try {
        const url = new URL(req.url);
        const path = url.pathname.split('/').filter(Boolean);
        const method = req.method;

        // GET /images/models - temp endpoint to list gemini models
        if (method === 'GET' && path[0] === 'images' && path[1] === 'models') {
            try {
                const models = await listGeminiModels();
                return new Response(JSON.stringify(models, null, 2), {
                    status: 200,
                    headers: JSON_HEADERS
                });
            } catch (error) {
                return new Response(JSON.stringify({
                    detail: error.message || 'Failed to list models'
                }), {
                    status: 500,
                    headers: JSON_HEADERS
                });
            }
        }

        // POST /images/enhance - enhance a single image
        if (method === 'POST' && path[0] === 'images' && path[1] === 'enhance') {
            const authResult = await authenticateUser(req);
            if (authResult instanceof Response) return authResult;

            const body = await req.json();
            const { imageUrl } = body;

            if (!imageUrl || typeof imageUrl !== 'string') {
                return new Response(JSON.stringify({
                    detail: 'imageUrl is required and must be a string'
                }), {
                    status: 400,
                    headers: JSON_HEADERS
                });
            }

            try {
                const enhancedImageUrl = await enhanceImage(imageUrl);
                return new Response(JSON.stringify({
                    enhancedImageUrl,
                    originalImageUrl: imageUrl
                }), {
                    status: 200,
                    headers: JSON_HEADERS
                });
            } catch (error) {
                console.error('Image enhancement error:', error);
                return new Response(JSON.stringify({
                    detail: error.message || 'Failed to enhance image'
                }), {
                    status: 500,
                    headers: JSON_HEADERS
                });
            }
        }

        return new Response(JSON.stringify({
            detail: 'Not found'
        }), {
            status: 404,
            headers: JSON_HEADERS
        });
    } catch (err) {
        console.error(err);
        return new Response(JSON.stringify({
            error: err.message
        }), {
            status: 500,
            headers: JSON_HEADERS
        });
    }
};

if (import.meta.main) {
    Deno.serve(handler);
}

