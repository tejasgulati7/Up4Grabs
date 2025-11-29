import { handleWatchlist } from './handlers/watchlist.ts';
import { handleWatchlistItems } from './handlers/watchlist-items.ts';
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

		if (pathname === '/watchlist') {
			return await handleWatchlist(req, userId);
		}

		if (pathname === '/watchlist/items') {
			return await handleWatchlistItems(req, userId);
		}

		if (pathname.startsWith('/watchlist/items/')) {
			const watchlistId = pathname.split('/')[3];
			return await handleWatchlistItems(req, userId, watchlistId);
		}

		if (pathname.startsWith('/watchlist/')) {
			const watchlistId = pathname.split('/')[2];
			return await handleWatchlist(req, userId, watchlistId);
		}

		return new Response('Not Found', {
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

