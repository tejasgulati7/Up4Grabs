import { supabase } from '../../utils/supabase.ts';
import { GeoPoint } from '../../utils/types.ts';
import { validate_category_attributes, validate_attribute_values } from '../../utils/validation.ts';
export async function createListing(body, userId) {
    if (!userId) {
        throw new Error('User not authenticated');
    }
    await validate_category_attributes(body.categoryPath, body.attributes, supabase);
    await validate_attribute_values(body.attributes ?? {}, supabase);
    const payload = {
        ownerId: userId,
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
    const { data, error } = await supabase.from('Listing').insert([payload]).select().single();
    if (error) throw error;
    return data;
}
