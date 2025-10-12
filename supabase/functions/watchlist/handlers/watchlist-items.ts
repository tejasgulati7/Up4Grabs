import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';
import { WatchlistEntry } from '../../utils/types.ts';

export async function handleWatchlistItems(req: Request, userId: string): Promise<Response> {

	if (req.method === 'GET') {
		const url = new URL(req.url);
		const watchlistId = url.searchParams.get('watchlist_id');
		
		if (!watchlistId) {
			return new Response(JSON.stringify({
				error: 'Missing watchlist_id parameter'
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}
		
		try {
			const watchlist = await WatchlistEntry.from_id(watchlistId, supabase);
			const matchedListings = await watchlist.get_matched_items(supabase);
			
			return new Response(JSON.stringify(matchedListings), {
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

