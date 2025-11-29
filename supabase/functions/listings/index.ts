import { createListing } from './handlers/createListing.ts';
import { getAllListings } from './handlers/getAllListings.ts';
import { getListing } from './handlers/getListing.ts';
import { getListingsByOwner } from './handlers/getListingsByOwner.ts';
import { getUserCoords, getListingsWithDistance } from './handlers/getNearbyListings.ts';
import { getRecentListings } from './handlers/getRecentListings.ts';
import { updateListing } from './handlers/updateListing.ts';
import { deleteListing } from './handlers/deleteListing.ts';
import { authenticateUser } from '../utils/auth.ts';
import { JSON_HEADERS } from '../utils/constants.ts';
export const handler = async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: JSON_HEADERS
        });
    }

    try {
        const url = new URL(req.url);
        const path = url.pathname.split('/').filter(Boolean);
        const method = req.method;
        if (method === 'POST' && path[0] === 'listings') {
            const authResult = await authenticateUser(req);
            if (authResult instanceof Response) return authResult;
            const { userId } = authResult;
            const body = await req.json();
            const data = await createListing(body, userId);
            return new Response(JSON.stringify(data), {
                status: 201,
                headers: JSON_HEADERS
            });
        }
        if (method === 'PATCH' && path[0] === 'listings' && path.length === 2) {
            const authResult = await authenticateUser(req);
            if (authResult instanceof Response) return authResult;
            const { userId } = authResult;
            const listingId = path[1];
            const body = await req.json();
            const updated = await updateListing(listingId, userId, body);
            return new Response(JSON.stringify(updated), {
                status: 200,
                headers: JSON_HEADERS
            });
        }
        if (method === 'DELETE' && path[0] === 'listings' && path.length === 2) {
            const authResult = await authenticateUser(req);
            if (authResult instanceof Response) return authResult;
            const { userId } = authResult;
            const listingId = path[1];
            const result = await deleteListing(listingId, userId);
            return new Response(JSON.stringify(result), {
                status: 200,
                headers: JSON_HEADERS
            });
        }
        if (method === 'GET' && path[0] === 'listings' && path.length === 1) {
            const ownerId = url.searchParams.get('ownerId');
            const data = ownerId ? await getListingsByOwner(ownerId) : await getAllListings();
            return new Response(JSON.stringify(data), {
                status: 200,
                headers: JSON_HEADERS
            });
        }
        if (method === 'GET' && path[0] === 'listings' && path[1] === 'nearby') {
            const authResult = await authenticateUser(req);
            if (authResult instanceof Response) return authResult;
            const { userId } = authResult;
            const radiusKm = Number(url.searchParams.get('radius')) || 5;
            const userCoords = await getUserCoords(userId);
            if (!userCoords) {
                return new Response(JSON.stringify({
                    detail: 'User location not found'
                }), {
                    status: 404,
                    headers: JSON_HEADERS
                });
            }
            const nearby = (await getListingsWithDistance(userCoords, radiusKm)).sort((a, b) => a.distance - b.distance);
            return new Response(JSON.stringify(nearby), {
                status: 200,
                headers: JSON_HEADERS
            });
        }
        if (method === 'GET' && path[0] === 'listings' && path[1] === 'recent') {
            const authResult = await authenticateUser(req);
            if (authResult instanceof Response) return authResult;
            const { userId } = authResult;
            const radiusKm = Number(url.searchParams.get('radius')) || 5;
            const recent = await getRecentListings(userId, radiusKm);
            return new Response(JSON.stringify(recent), {
                status: 200,
                headers: JSON_HEADERS
            });
        }
        if (method === 'GET' && path[0] === 'listings' && path.length === 2) {
            const data = await getListing(path[1]);
            if (!data) {
                return new Response(JSON.stringify({
                    detail: 'Listing not found'
                }), {
                    status: 404,
                    headers: JSON_HEADERS
                });
            }
            return new Response(JSON.stringify(data), {
                status: 200,
                headers: JSON_HEADERS
            });
        }
        return new Response(JSON.stringify({
            detail: 'Not found'
        }), {
            status: 404,
            headers: JSON_HEADERS
        });
    } catch (err) {
        console.error(err);
        return new Response(JSON.stringify({
            error: err.message
        }), {
            status: 500,
            headers: JSON_HEADERS
        });
    }
};

if (import.meta.main) {
    Deno.serve(handler);
}

