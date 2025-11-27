import { supabase } from '../../utils/supabase.ts';
export async function getAllListings() {
    const { data, error } = await supabase
        .from('Listing')
        .select('*')
        .eq('status', 'available')
        .order('createdAt', {
            ascending: false
        });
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

    // Collect all unique attribute IDs
    const attributeIds = new Set();
    listings.forEach(listing => {
        if (listing.attributes && typeof listing.attributes === 'object') {
            Object.keys(listing.attributes).forEach(attrId => attributeIds.add(attrId));
        }
    });

    let categoryMap = new Map();
    if (categoryPaths.size > 0) {
        // Query all category names
        const { data: categories, error: catError } = await supabase
            .from('taxonomy_categories')
            .select('category_path, category_name')
            .in('category_path', Array.from(categoryPaths));

        if (!catError && categories) {
            categories.forEach(cat => {
                categoryMap.set(cat.category_path, cat.category_name);
            });
        }
    }

    let attributeMap = new Map();
    if (attributeIds.size > 0) {
        // Query all attribute names and values
        const { data: attributes, error: attrError } = await supabase
            .from('taxonomy_attributes')
            .select('attribute_id, attribute_name, values')
            .in('attribute_id', Array.from(attributeIds));

        if (!attrError && attributes) {
            attributes.forEach(attr => {
                attributeMap.set(attr.attribute_id, {
                    name: attr.attribute_name,
                    values: attr.values || []
                });
            });
        }
    }

    // Enrich each listing
    return listings.map(listing => {
        let categoryPathText = listing.categoryPath;
        if (listing.categoryPath) {
            const parts = listing.categoryPath.split('.');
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

        let attributesText = {};
        if (listing.attributes && typeof listing.attributes === 'object') {
            Object.keys(listing.attributes).forEach(attrId => {
                const attrInfo = attributeMap.get(attrId);
                if (attrInfo) {
                    const valueId = listing.attributes[attrId];
                    let valueName = valueId;
                    
                    if (Array.isArray(attrInfo.values)) {
                        const valueObj = attrInfo.values.find((v: any) => v.value_id === valueId);
                        if (valueObj && valueObj.name) {
                            valueName = valueObj.name;
                        }
                    }
                    
                    attributesText[attrInfo.name] = valueName;
                }
            });
        }

        return {
            ...listing,
            categoryPathText,
            attributesText
        };
    });
}
