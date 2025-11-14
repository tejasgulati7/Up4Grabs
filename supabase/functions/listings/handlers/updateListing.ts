import { supabase } from '../../utils/supabase.ts';
export async function updateListing(listingId, userId, updates) {
  const { data: existing, error: fetchError } = await supabase.from('Listing').select('ownerId').eq('id', listingId).single();
  if (fetchError || !existing) {
    throw new Error('Listing not found');
  }
  if (existing.ownerId !== userId) {
    throw new Error('Unauthorized');
  }
  const { data, error } = await supabase.from('Listing').update(updates).eq('id', listingId).select().single();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}
