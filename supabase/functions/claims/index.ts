declare const Deno: any;
import { handleClaims } from './handlers/claims.ts';
import { handleClaimById } from './handlers/claim-by-id.ts';
import { authenticateUser } from '../utils/auth.ts';
import { JSON_HEADERS } from '../utils/constants.ts';

export const handler = async (req: any) => {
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

		const parts = pathname.split('/').filter(Boolean);
		const claimsIdx = parts.lastIndexOf('claims');
		const id = claimsIdx >= 0 ? parts[claimsIdx + 1] ?? null : null;

		if (!id && pathname.includes('/claims')) {
			return await handleClaims(req, userId);
		}

		if (id) {
			return await handleClaimById(req, id, userId);
		}

		return new Response(JSON.stringify({
			error: 'Not Found'
		}), {
			status: 404,
			headers: JSON_HEADERS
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
};

if (import.meta.main) {
	Deno.serve(handler);
}

