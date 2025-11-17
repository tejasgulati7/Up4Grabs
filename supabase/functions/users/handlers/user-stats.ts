import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

export async function handleUserStats(req: Request, userId: string, targetUserId: string): Promise<Response> {
    if (req.method !== 'GET') {
        return new Response('Method Not Allowed', {
            status: 405
        });
    }

    try {
        // Fetch user profile information
        const { data: userProfile, error: userError } = await supabase
            .from('User')
            .select('id, displayName, ratingAvg, ratingCount, createdAt')
            .eq('id', targetUserId)
            .single();

        if (userError || !userProfile) {
            return new Response(JSON.stringify({
                error: 'User not found'
            }), {
                status: 404,
                headers: JSON_HEADERS
            });
        }

        // Count listings by status
        const { data: listingsData, error: listingsError } = await supabase
            .from('Listing')
            .select('status')
            .eq('ownerId', targetUserId);

        if (listingsError) {
            throw new Error(`Failed to fetch listings: ${listingsError.message}`);
        }

        // Count listings by status
        const listingsPosted = listingsData?.length || 0;
        const activeListings = listingsData?.filter((l: any) => l.status === 'available').length || 0;
        const completedListings = listingsData?.filter((l: any) => l.status === 'completed').length || 0;

        // Count claims made by this user (as claimer)
        const { count: claimsMadeCount, error: claimsMadeError } = await supabase
            .from('claims')
            .select('*', { count: 'exact', head: true })
            .eq('claimer_id', targetUserId);

        if (claimsMadeError) {
            throw new Error(`Failed to fetch claims made: ${claimsMadeError.message}`);
        }

        // Count claims received on this user's listings (as owner)
        const { count: claimsReceivedCount, error: claimsReceivedError } = await supabase
            .from('claims')
            .select('*', { count: 'exact', head: true })
            .eq('owner_id', targetUserId);

        if (claimsReceivedError) {
            throw new Error(`Failed to fetch claims received: ${claimsReceivedError.message}`);
        }

        // Build response
        const response = {
            userId: userProfile.id,
            displayName: userProfile.displayName,
            ratingAvg: userProfile.ratingAvg || 0,
            ratingCount: userProfile.ratingCount || 0,
            stats: {
                listingsPosted,
                activeListings,
                completedListings,
                claimsReceived: claimsReceivedCount || 0,
                claimsMade: claimsMadeCount || 0,
                memberSince: userProfile.createdAt
            }
        };

        return new Response(JSON.stringify(response), {
            status: 200,
            headers: JSON_HEADERS
        });

    } catch (error) {
        console.error('Error fetching user stats:', error);
        return new Response(JSON.stringify({
            error: error.message || 'Internal Server Error'
        }), {
            status: 500,
            headers: JSON_HEADERS
        });
    }
}
