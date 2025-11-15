import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';
import { WatchlistEntry } from '../../utils/types.ts';

export async function handleWatchlistItems(req: Request, userId: string, watchlistId?: string): Promise<Response> {

	if (req.method === 'GET') {
		try {
			if (watchlistId) {
				const watchlist = await WatchlistEntry.from_id(watchlistId, supabase);
				
				if (watchlist.user_id !== userId) {
					return new Response(JSON.stringify({
						error: 'Forbidden: You do not have access to this watchlist'
					}), {
						status: 403,
						headers: JSON_HEADERS
					});
				}
				
				const matchedListings = await watchlist.get_matched_items(supabase);
				
				return new Response(JSON.stringify(matchedListings), {
					status: 200,
					headers: JSON_HEADERS
				});
			} else {
				const watchlists = await WatchlistEntry.from_user_id(userId, supabase);
				
				const allListingIds = new Set<string>();
				for (const watchlist of watchlists) {
					for (const listingId of watchlist.matched_listing_ids) {
						allListingIds.add(listingId);
					}
				}
				
				if (allListingIds.size === 0) {
					return new Response(JSON.stringify([]), {
						status: 200,
						headers: JSON_HEADERS
					});
				}
				
				const { data: listings, error } = await supabase
					.from('Listing')
					.select('*')
					.in('id', Array.from(allListingIds));
				
				if (error) {
					throw new Error(error.message);
				}
				
				return new Response(JSON.stringify(listings || []), {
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

	return new Response('Method Not Allowed', {
		status: 405
	});
}

