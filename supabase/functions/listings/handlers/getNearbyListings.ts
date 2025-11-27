import { supabase } from '../../utils/supabase.ts';
import { GeoPoint, haversineDistance } from '../../utils/types.ts';
export async function getUserCoords(userId) {
  const { data, error } = await supabase.from('User').select('publicCenter').eq('id', userId).single();
  if (error) throw error;
  if (!data?.publicCenter) return null;
  return GeoPoint.fromWKB(data.publicCenter);
}
export async function getListingsWithDistance(userCoords, radiusKm) {
    const { data: listings, error } = await supabase
        .from('Listing')
        .select('*')
        .eq('status', 'available');
    if (error) throw error;
    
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
    
    const withDistance = listings.map((listing)=>{
        const coords = GeoPoint.fromWKB(listing.publicCenter);
        
        let categoryPathText = listing.categoryPath;
        if (listing.categoryPath && categoryMap.size > 0) {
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
        
        if (!coords) return {
        ...listing,
        categoryPathText,
        attributesText,
        distance: null
        };
        return {
        ...listing,
        categoryPathText,
        attributesText,
        distance: haversineDistance(userCoords, coords)
        };
    });
    return withDistance.filter((l)=>l.distance !== null && l.distance <= radiusKm);
}
