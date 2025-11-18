import { supabase } from '../../utils/supabase.ts';
import { getEnhancedImageIfCached } from '../../images/handlers/enhanceImage.ts';

export async function getListing(listingId: string) {
    const { data, error } = await supabase.from('Listing').select('*').eq('id', listingId).maybeSingle();
    if (error) throw error;

    if (!data) {
        return null;
    }

    if (data.photoUrls && Array.isArray(data.photoUrls) && data.photoUrls.length > 0) {
        try {
            const maybeEnhanced = await Promise.all(
                data.photoUrls.map(async (url: string) => (await getEnhancedImageIfCached(url)) ?? url)
            );
            return { ...data, photoUrls: maybeEnhanced };
        } catch (err) {
            console.error('Failed to check cached enhanced images:', err);
            return data;
        }
    }

    return data;
}
