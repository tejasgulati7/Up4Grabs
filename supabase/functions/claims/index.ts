// supabase/functions/claims/index.ts
/* global Deno */
// @ts-ignore
declare const Deno: any;
import { handleClaims } from './handlers/claims.ts';
import { handleClaimById } from './handlers/claim-by-id.ts';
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

		// Parse the path to extract ID
		const parts = pathname.split('/').filter(Boolean);
		const claimsIdx = parts.lastIndexOf('claims');
		const id = claimsIdx >= 0 ? parts[claimsIdx + 1] ?? null : null;

		// Routes:
		// POST   /claims                      -> create a claim
		// GET    /claims?listing_id=&as=      -> list claims
		// GET    /claims/:id                  -> get single claim
		// PATCH  /claims/:id                  -> update status
		// DELETE /claims/:id                  -> cancel claim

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
});
