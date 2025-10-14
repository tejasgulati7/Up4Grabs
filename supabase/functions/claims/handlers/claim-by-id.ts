import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

const CLAIMS = 'claims';
const LISTINGS = 'Listing';

export async function handleClaimById(req: Request, id: string, userId: string): Promise<Response> {
	if (req.method === 'GET') {
		const { data, error } = await supabase
			.from(CLAIMS)
			.select('*')
			.eq('id', id)
			.single();

		if (error || !data) {
			return new Response(JSON.stringify({
				error: 'not found'
			}), {
				status: 404,
				headers: JSON_HEADERS
			});
		}

		// Get listing details
		const { data: listing } = await supabase
			.from(LISTINGS)
			.select('id, title, description, photoUrls, status, ownerId')
			.eq('id', data.listing_id)
			.single();

		// Permission check
		const isOwner = listing?.ownerId === userId;
		const isClaimer = data.claimer_id === userId;

		if (!isOwner && !isClaimer) {
			return new Response(JSON.stringify({
				error: 'forbidden'
			}), {
				status: 403,
				headers: JSON_HEADERS
			});
		}

		return new Response(JSON.stringify({
			...data,
			listing
		}), {
			status: 200,
			headers: JSON_HEADERS
		});
	}

	if (req.method === 'PATCH') {
		let body: any = {};
		try {
			body = await req.json();
		} catch {
			return new Response(JSON.stringify({
				error: 'invalid JSON'
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}

		const status = body.status;
		if (!status) {
			return new Response(JSON.stringify({
				error: 'status is required'
			}), {
				status: 400,
				headers: JSON_HEADERS
			});
		}

		// Get current claim
		const { data: current, error: cerr } = await supabase
			.from(CLAIMS)
			.select('*')
			.eq('id', id)
			.single();

		if (cerr || !current) {
			return new Response(JSON.stringify({
				error: 'not found'
			}), {
				status: 404,
				headers: JSON_HEADERS
			});
		}

		// Get listing owner
		const { data: listing } = await supabase
			.from(LISTINGS)
			.select('ownerId')
			.eq('id', current.listing_id)
			.single();

		// Permission checks
		const isOwner = listing?.ownerId === userId;
		const isClaimer = current.claimer_id === userId;

		if (status === 'accepted' && !isOwner) {
			return new Response(JSON.stringify({
				error: 'only listing owner can accept claims'
			}), {
				status: 403,
				headers: JSON_HEADERS
			});
		}

		if (status === 'cancelled' && !isClaimer) {
			return new Response(JSON.stringify({
				error: 'only claimer can cancel their claim'
			}), {
				status: 403,
				headers: JSON_HEADERS
			});
		}

		if (status === 'completed' && !isOwner && !isClaimer) {
			return new Response(JSON.stringify({
				error: 'only owner or claimer can mark completed'
			}), {
				status: 403,
				headers: JSON_HEADERS
			});
		}

		if (status === 'cancelled' && current.status !== 'pending') {
			return new Response(JSON.stringify({
				error: 'only pending claims can be cancelled'
			}), {
				status: 409,
				headers: JSON_HEADERS
			});
		}

		if (status === 'accepted') {
			const { data: accepted } = await supabase
				.from(CLAIMS)
				.select('id')
				.eq('listing_id', current.listing_id)
				.eq('status', 'accepted')
				.maybeSingle();

			if (accepted && accepted.id !== id) {
				return new Response(JSON.stringify({
					error: 'another claim is already accepted for this listing'
				}), {
					status: 409,
					headers: JSON_HEADERS
				});
			}
		}

		// Update claim
		const { data, error } = await supabase
			.from(CLAIMS)
			.update({
				status,
				updated_at: new Date().toISOString()
			})
			.eq('id', id)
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

		if (status === 'accepted') {
			// Update listing to 'claimed'
			await supabase
				.from(LISTINGS)
				.update({ status: 'claimed' })
				.eq('id', current.listing_id);

			// Auto-reject other pending claims
			await supabase
				.from(CLAIMS)
				.update({
					status: 'cancelled',
					updated_at: new Date().toISOString()
				})
				.eq('listing_id', current.listing_id)
				.eq('status', 'pending')
				.neq('id', id);
		}

		if (status === 'completed') {
			await supabase
				.from(LISTINGS)
				.update({ status: 'completed' })
				.eq('id', current.listing_id);
		}

		return new Response(JSON.stringify(data), {
			status: 200,
			headers: JSON_HEADERS
		});
	}

	if (req.method === 'DELETE') {
		const { data: current } = await supabase
			.from(CLAIMS)
			.select('claimer_id')
			.eq('id', id)
			.single();

		if (!current) {
			return new Response(JSON.stringify({
				error: 'not found'
			}), {
				status: 404,
				headers: JSON_HEADERS
			});
		}

		if (current.claimer_id !== userId) {
			return new Response(JSON.stringify({
				error: 'only claimer can delete their claim'
			}), {
				status: 403,
				headers: JSON_HEADERS
			});
		}

		const { data, error } = await supabase
			.from(CLAIMS)
			.update({
				status: 'cancelled',
				updated_at: new Date().toISOString()
			})
			.eq('id', id)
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

		return new Response(JSON.stringify(data), {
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
