import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

export async function handleSearch(req: Request, userId: string): Promise<Response> {

    if (req.method === 'GET') {
        try {
            const url = new URL(req.url);
            const keyword = url.searchParams.get('q');
            const categoryPath = url.searchParams.get('category_path');
            const limitParam = url.searchParams.get('limit');
            const offsetParam = url.searchParams.get('offset');

            // Parse limit parameter: clamp to 1-100, default to 20
            const limit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10) || 0, 1), 100) : 20;
            // Parse offset parameter: ensure non-negative, default to 0
            const offset = offsetParam ? Math.max(parseInt(offsetParam, 10) || 0, 0) : 0;

            const { data, error } = await supabase.rpc('search_listings', {
                p_keyword: keyword,
                p_category_path: categoryPath,
                p_limit: limit,
                p_offset: offset
            });

            if (error) {
                throw new Error(error.message);
            }

            return new Response(JSON.stringify(data || []), {
                status: 200,
                headers: JSON_HEADERS
            });
        } catch (error) {
            return new Response(JSON.stringify({
                error: error.message
            }), {
                status: 500,
                headers: JSON_HEADERS
            });
        }
    }

    return new Response('Method Not Allowed', {
        status: 405
    });
}



