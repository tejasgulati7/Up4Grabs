import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

export async function handleAttributes(req: Request, userId: string): Promise<Response> {

	if (req.method === 'GET') {
		try {
			const url = new URL(req.url);
			const attributeIdsParam = url.searchParams.get('attribute_ids');
			
			if (!attributeIdsParam) {
				return new Response(JSON.stringify({
					error: 'attribute_ids parameter is required'
				}), {
					status: 400,
					headers: JSON_HEADERS
				});
			}
			
			const attributeIds = attributeIdsParam.split(',').map(id => id.trim()).filter(id => id);
			
			if (attributeIds.length === 0) {
				return new Response(JSON.stringify({
					error: 'attribute_ids list cannot be empty'
				}), {
					status: 400,
					headers: JSON_HEADERS
				});
			}
			
			const { data, error } = await supabase
				.from('taxonomy_attributes')
				.select('attribute_id, attribute_name, values')
				.in('attribute_id', attributeIds);
			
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

