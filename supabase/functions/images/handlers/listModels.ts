import { JSON_HEADERS } from '../../utils/constants.ts';

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY environment variable is required');
}

/**
 * Lists available Gemini models to help debug which model to use
 */
export async function listGeminiModels() {
    const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`;

    const response = await fetch(listUrl);

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to list models: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data;
}

