import { getUserCoords, getListingsWithDistance } from './getNearbyListings.ts';
export async function getRecentListings(userId, radiusKm) {
    const userCoords = await getUserCoords(userId);
    if (!userCoords) return {
        error: 'User location not found',
        status: 404
    };
    const listings = await getListingsWithDistance(userCoords, radiusKm);
    const recent = listings.sort((a, b)=>new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return recent;
}
