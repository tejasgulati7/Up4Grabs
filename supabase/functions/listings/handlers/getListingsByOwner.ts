import { supabase } from '../../utils/supabase.ts';

export async function getListingsByOwner(ownerId) {
    const { data, error } = await supabase
        .from('Listing')
        .select('*')
        .eq('ownerId', ownerId)
        .order('createdAt', { ascending: false });
    if (error) throw error;
    return data ?? [];
}


