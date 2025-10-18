import { handleCategories } from './handlers/categories.ts';
import { handleAttributes } from './handlers/attributes.ts';
import { authenticateUser } from '../utils/auth.ts';
import { JSON_HEADERS } from '../utils/constants.ts';

Deno.serve(async (req) => {
	if (req.method === 'OPTIONS') {
		return new Response(null, {
			status: 204,
			headers: JSON_HEADERS
		});
	}

	try {
		const url = new URL(req.url);
		const pathname = url.pathname;

		const authResult = await authenticateUser(req);

		if (authResult instanceof Response) {
			return authResult;
		}

		const { userId } = authResult;

		if (pathname === '/taxonomy/categories') {
			return await handleCategories(req, userId);
		}

		if (pathname === '/taxonomy/attributes') {
			return await handleAttributes(req, userId);
		}

		return new Response('Not Found', {
			status: 404
		});
	} catch (err) {
		console.error(err);
		return new Response(JSON.stringify({
			error: 'Internal Server Error'
		}), {
			status: 500,
			headers: JSON_HEADERS
		});
	}
});
