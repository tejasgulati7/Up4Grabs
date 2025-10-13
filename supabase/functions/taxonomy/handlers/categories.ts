import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

export async function handleCategories(req: Request, userId: string): Promise<Response> {

	if (req.method === 'GET') {
		try {
			const url = new URL(req.url);
			const categoryPath = url.searchParams.get('category_path') || '';
			
			const { data, error } = await supabase.rpc('get_direct_subcategories', {
				p_category_path: categoryPath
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

