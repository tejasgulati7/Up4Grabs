import { supabase } from '../../utils/supabase.ts';

export async function getListingsByOwner(ownerId) {
    const { data, error } = await supabase
        .from('Listing')
        .select('*')
        .eq('ownerId', ownerId)
        .order('createdAt', { ascending: false });
    if (error) throw error;
    
    const listings = data ?? [];
    
    // Collect all unique category paths
    const categoryPaths = new Set();
    listings.forEach(listing => {
        if (listing.categoryPath) {
            const parts = listing.categoryPath.split('.');
            for (let i = 1; i <= parts.length; i++) {
                categoryPaths.add(parts.slice(0, i).join('.'));
            }
        }
    });

    if (categoryPaths.size === 0) {
        return listings;
    }

    // Query all category names
    const { data: categories, error: catError } = await supabase
        .from('taxonomy_categories')
        .select('category_path, category_name')
        .in('category_path', Array.from(categoryPaths));

    if (catError || !categories) {
        return listings;
    }

    const categoryMap = new Map();
    categories.forEach(cat => {
        categoryMap.set(cat.category_path, cat.category_name);
    });

    // Enrich each listing
    return listings.map(listing => {
        if (!listing.categoryPath) {
            return listing;
        }

        const parts = listing.categoryPath.split('.');
        const names = [];
        for (let i = 1; i <= parts.length; i++) {
            const path = parts.slice(0, i).join('.');
            const name = categoryMap.get(path);
            if (name) {
                names.push(name);
            }
        }

        return {
            ...listing,
            categoryPathText: names.length > 0 ? names.join(' > ') : listing.categoryPath
        };
    });
}


