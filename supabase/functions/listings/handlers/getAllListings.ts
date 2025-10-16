import { supabase } from '../../utils/supabase.ts';
export async function getAllListings() {
    const { data, error } = await supabase.from('Listing').select('*').order('createdAt', {
        ascending: false
    });
    if (error) throw error;
    return data ?? [];
}
