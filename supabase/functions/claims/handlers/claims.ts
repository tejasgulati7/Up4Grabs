import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

const CLAIMS = 'claims';
const LISTINGS = 'Listing';
const CONVERSATIONS = 'conversations';

export async function handleClaims(req: Request, userId: string): Promise<Response> {
	if (req.method === 'POST') {
		let body: any = {};
		try {
			body = await req.json();
		} catch {
			// Empty body
		}

		const listingId = body.listingId;
		if (!listingId) {
			return new Response(JSON.stringify({
				error: 'listingId is required'
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}

		// Fetch listing
		const { data: listing, error: lerr } = await supabase
			.from(LISTINGS)
			.select('id, ownerId, status')
			.eq('id', listingId)
			.single();

		if (lerr || !listing) {
			return new Response(JSON.stringify({
				error: 'listing not found'
			}), {
				status: 404,
				headers: JSON_HEADERS
			});
		}

		if (listing.status && listing.status !== 'available') {
			return new Response(JSON.stringify({
				error: 'listing not available for claims'
			}), {
				status: 409,
				headers: JSON_HEADERS
			});
		}

		if (listing.ownerId === userId) {
			return new Response(JSON.stringify({
				error: 'owner cannot claim own listing'
			}), {
				status: 403,
				headers: JSON_HEADERS
			});
		}

		// Check duplicate pending claim
		const { data: dup } = await supabase
			.from(CLAIMS)
			.select('id')
			.eq('listing_id', listingId)
			.eq('claimer_id', userId)
			.eq('status', 'pending')
			.maybeSingle();

		if (dup) {
			return new Response(JSON.stringify({
				error: 'you already have a pending claim'
			}), {
				status: 409,
				headers: JSON_HEADERS
			});
		}

		// Create claim
		const { data, error } = await supabase
			.from(CLAIMS)
			.insert([{
				listing_id: listingId,
				owner_id: listing.ownerId,
				claimer_id: userId,
				status: 'pending',
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString()
			}])
			.select('*')
			.single();

		if (error) {
			return new Response(JSON.stringify({
				error: error.message
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}

		// Auto-create conversation
		const { data: conversation } = await supabase
			.from(CONVERSATIONS)
			.insert({
				listing_id: listingId,
				created_at: new Date().toISOString()
			})
			.select('id')
			.single();

		return new Response(JSON.stringify({
			...data,
			conversationId: conversation?.id
		}), {
			status: 201,
			headers: JSON_HEADERS
		});
	}

	if (req.method === 'GET') {
		const url = new URL(req.url);
		const listingId = url.searchParams.get('listing_id') || url.searchParams.get('listingId');
		const statusFilter = url.searchParams.get('status');
		const _as = url.searchParams.get('as'); // "owner" | "claimer"

		let q = supabase
			.from(CLAIMS)
			.select('*')
			.order('created_at', { ascending: false });

		if (listingId) q = q.eq('listing_id', listingId);
		if (statusFilter) q = q.eq('status', statusFilter);
		if (_as === 'owner') q = q.eq('owner_id', userId);
		if (_as === 'claimer') q = q.eq('claimer_id', userId);

		const { data, error } = await q;

		if (error) {
			return new Response(JSON.stringify({
				error: error.message
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}

		return new Response(JSON.stringify({
			claims: data,
			count: data?.length || 0
		}), {
			status: 200,
			headers: JSON_HEADERS
		});
	}

	return new Response(JSON.stringify({
		error: 'Method Not Allowed'
	}), {
		status: 405,
		headers: JSON_HEADERS
	});
}
