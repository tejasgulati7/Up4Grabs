import { supabase } from '../../utils/supabase.ts';
import { getEnhancedImageIfCached } from '../../images/handlers/enhanceImage.ts';

export async function getListing(listingId: string) {
    const { data, error } = await supabase.from('Listing').select('*').eq('id', listingId).maybeSingle();
    if (error) throw error;

    if (!data) {
        return null;
    }

    // Get category path text
    let categoryPathText = data.categoryPath;
    if (data.categoryPath) {
        const parts = data.categoryPath.split('.');
        const categoryPaths = [];
        for (let i = 1; i <= parts.length; i++) {
            categoryPaths.push(parts.slice(0, i).join('.'));
        }

        const { data: categories, error: catError } = await supabase
            .from('taxonomy_categories')
            .select('category_path, category_name')
            .in('category_path', categoryPaths);

        if (!catError && categories) {
            const categoryMap = new Map();
            categories.forEach(cat => {
                categoryMap.set(cat.category_path, cat.category_name);
            });

            const names = [];
            for (let i = 1; i <= parts.length; i++) {
                const path = parts.slice(0, i).join('.');
                const name = categoryMap.get(path);
                if (name) {
                    names.push(name);
                }
            }
            if (names.length > 0) {
                categoryPathText = names.join(' > ');
            }
        }
    }

    if (data.photoUrls && Array.isArray(data.photoUrls) && data.photoUrls.length > 0) {
        try {
            const maybeEnhanced = await Promise.all(
                data.photoUrls.map(async (url: string) => (await getEnhancedImageIfCached(url)) ?? url)
            );
            return { ...data, photoUrls: maybeEnhanced, categoryPathText };
        } catch (err) {
            console.error('Failed to check cached enhanced images:', err);
            return { ...data, categoryPathText };
        }
    }

    return { ...data, categoryPathText };
}
