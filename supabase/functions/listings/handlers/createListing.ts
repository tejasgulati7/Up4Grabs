import { supabase } from '../../utils/supabase.ts';
import { GeoPoint } from '../../utils/types.ts';
export async function createListing(body) {
  const payload = {
    ownerId: body.ownerId,
    title: body.title,
    description: body.description,
    status: body.status ?? 'available',
    condition: body.condition ?? 'new',
    photoUrls: body.photoUrls ?? [],
    expiresAt: body.expiresAt,
    attributes: body.attributes ?? {},
    categoryPath: body.categoryPath,
    publicCenter: body.publicCenter ? new GeoPoint(body.publicCenter.lng, body.publicCenter.lat).toWKT() : null,
    preciseLocation: body.preciseLocation ? new GeoPoint(body.preciseLocation.lng, body.preciseLocation.lat).toWKT() : null
  };
  const { data, error } = await supabase.from('Listing').insert([
    payload
  ]).select().single();
  if (error) throw error;
  return data;
}
