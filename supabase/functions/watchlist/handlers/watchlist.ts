import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';
import { WatchlistEntry } from '../../utils/types.ts';

export async function handleWatchlist(req: Request, userId: string, watchlistId?: string): Promise<Response> {

	if (req.method === 'GET') {
		try {
			if (watchlistId) {
				const watchlistEntry = await WatchlistEntry.from_id(watchlistId, supabase);

				return new Response(JSON.stringify(watchlistEntry), {
					status: 200,
					headers: JSON_HEADERS
				});
			} else {
				const userWatchlistEntries = await WatchlistEntry.from_user_id(userId, supabase);

				return new Response(JSON.stringify(userWatchlistEntries), {
					status: 200,
					headers: JSON_HEADERS
				});
			}
		} catch (error) {
			return new Response(JSON.stringify({
				error: error.message
			}), {
				status: 500,
				headers: JSON_HEADERS
			});
		}
	}

	if (req.method === 'POST') {
		const body = await req.json();

		try {
			const watchlistId = await WatchlistEntry.create(body, userId, supabase);

			return new Response(JSON.stringify({ id: watchlistId }), {
				status: 201,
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

	if (req.method === 'PATCH') {
		if (!watchlistId) {
			return new Response(JSON.stringify({
				error: 'Watchlist ID is required for PATCH requests'
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}

		const body = await req.json();

		try {
			const watchlistEntry = await WatchlistEntry.from_id(watchlistId, supabase);
			await watchlistEntry.update(body, userId, supabase);

			return new Response(null, {
				status: 204,
				headers: JSON_HEADERS
			});
		} catch (error) {
			const statusCode = error.message?.includes('Unauthorized') ? 401 :
				error.message?.includes('not found') ? 404 : 500;

			return new Response(JSON.stringify({
				error: error.message
			}), {
				status: statusCode,
				headers: JSON_HEADERS
			});
		}
	}

	if (req.method === 'DELETE') {
		if (!watchlistId) {
			return new Response(JSON.stringify({
				error: 'Watchlist ID is required for DELETE requests'
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}

		try {
			const watchlistEntry = await WatchlistEntry.from_id(watchlistId, supabase);
			await watchlistEntry.delete(userId, supabase);

			return new Response(null, {
				status: 204,
				headers: JSON_HEADERS
			});
		} catch (error) {
			const statusCode = error.message?.includes('Unauthorized') ? 401 :
				error.message?.includes('not found') ? 404 : 500;

			return new Response(JSON.stringify({
				error: error.message
			}), {
				status: statusCode,
				headers: JSON_HEADERS
			});
		}
	}

	return new Response('Method Not Allowed', {
		status: 405,
		headers: JSON_HEADERS
	});
}

