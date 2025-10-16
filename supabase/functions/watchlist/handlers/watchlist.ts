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
			await WatchlistEntry.create(body, userId, supabase);
			
			return new Response(null, {
				status: 201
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

