import { supabase } from '../../utils/supabase.ts';
import { GeoPoint, haversineDistance } from '../../utils/types.ts';
export async function getUserCoords(userId) {
  const { data, error } = await supabase.from('User').select('publicCenter').eq('id', userId).single();
  if (error) throw error;
  if (!data?.publicCenter) return null;
  return GeoPoint.fromWKB(data.publicCenter);
}
export async function getListingsWithDistance(userCoords, radiusKm) {
    const { data: listings, error } = await supabase.from('Listing').select('*');
    if (error) throw error;
    const withDistance = listings.map((listing)=>{
        const coords = GeoPoint.fromWKB(listing.publicCenter);
        if (!coords) return {
        ...listing,
        distance: null
        };
        return {
        ...listing,
        distance: haversineDistance(userCoords, coords)
        };
    });
    return withDistance.filter((l)=>l.distance !== null && l.distance <= radiusKm);
}
