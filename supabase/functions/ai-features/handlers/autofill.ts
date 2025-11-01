import { JSON_HEADERS } from '../../utils/constants.ts';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { SYSTEM_PROMPT } from './prompt.ts';

export async function handleAutofill(req: Request, userId: string): Promise<Response> {
	if (req.method === 'GET') {
		try {
			const url = new URL(req.url);
			const imageUrl = url.searchParams.get('url');

			if (!imageUrl) {
				return new Response(JSON.stringify({
					error: 'URL query parameter is required'
				}), {
					status: 400,
					headers: JSON_HEADERS
				});
			}

			const result = await geminiAutofill(imageUrl);

			return new Response(JSON.stringify(result), {
				status: 200,
				headers: JSON_HEADERS
			});
		} catch (error) {
			return new Response(JSON.stringify({
				error: error.message
			}), {
				status: 500,
				headers: JSON_HEADERS
			});
		}
	}

	return new Response('Method Not Allowed', {
		status: 405
	});
}

async function geminiAutofill(imageUrl: string): Promise<any> {
	const imageResponse = await fetch(imageUrl);
	const imageArrayBuffer = await imageResponse.arrayBuffer();
	const uint8Array = new Uint8Array(imageArrayBuffer);
	const base64Image = btoa(
		uint8Array.reduce((data, byte) => data + String.fromCharCode(byte), '')
	);

	const url = new URL(imageUrl);
	const pathname = url.pathname.toLowerCase();
	const extension = pathname.split(".").pop();

	const mimeTypes: Record<string, string> = {
		jpg: "image/jpeg",
		jpeg: "image/jpeg",
		png: "image/png",
		gif: "image/gif",
		webp: "image/webp",
	};

	const mimeType = mimeTypes[extension || ""] || "image/jpeg";

	const genAI = new GoogleGenerativeAI(Deno.env.get("GEMINI_API_KEY") ?? "");
	const model = genAI.getGenerativeModel({
		model: "gemini-2.5-flash",
		generationConfig: {
			responseMimeType: "application/json",
			responseSchema: {
				type: "object",
				properties: {
					listing_name: {
						type: "string",
						description: "A concise, descriptive name for the listing",
					},
				},
				required: ["listing_name"],
			},
		},
	});

	const systemPrompt = SYSTEM_PROMPT;

	const result = await model.generateContent([
		{
			inlineData: {
				mimeType: mimeType,
				data: base64Image,
			},
		},
		systemPrompt,
	]);

	const response = result.response;
	const text = response.text();
	const parsed = JSON.parse(text);

	return parsed;
}
