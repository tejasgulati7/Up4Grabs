import { supabase } from '../../utils/supabase.ts';
export async function getListing(listingId) {
    const { data, error } = await supabase.from('Listing').select('*').eq('id', listingId).maybeSingle();
    if (error) throw error;
    return data;
}
