import { supabase } from '../../utils/supabase.ts';

export async function deleteListing(listingId: string, userId: string) {
  const { data: existing, error: fetchError } = await supabase
    .from('Listing')
    .select('ownerId')
    .eq('id', listingId)
    .single();

  if (fetchError || !existing) {
    throw new Error('Listing not found');
  }

  if (existing.ownerId !== userId) {
    throw new Error('Unauthorized');
  }

  const { error } = await supabase
    .from('Listing')
    .delete()
    .eq('id', listingId);

  if (error) {
    throw new Error(error.message);
  }

  return { success: true, message: 'Listing deleted successfully' };
}

