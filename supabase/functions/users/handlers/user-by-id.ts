import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

const TABLE = 'User';
const ALLOWED_FIELDS = ['displayName', 'photoUrl', 'city', 'publicCenter'];

export async function handleUserById(req: Request, id: string): Promise<Response> {
    if (req.method === 'GET') {
        const { data, error } = await supabase
            .from(TABLE)
            .select('*')
            .eq('id', id)
            .maybeSingle();

        if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 400,
                headers: JSON_HEADERS
            });
        }
        if (!data) {
            return new Response(JSON.stringify({ error: 'not found' }), {
                status: 404,
                headers: JSON_HEADERS
            });
        }
        return new Response(JSON.stringify(data), {
            status: 200,
            headers: JSON_HEADERS
        });
    }

    if (req.method === 'POST') {
        return new Response(null, { status: 204 });
    }

    if (req.method === 'PATCH') {
        let body: Record<string, any> = {};
        try {
            body = await req.json();
        } catch {
            return new Response(JSON.stringify({ error: 'invalid JSON' }), {
                status: 400,
                headers: JSON_HEADERS
            });
        }

        const updateData = Object.fromEntries(
            Object.entries(body).filter(([k]) => ALLOWED_FIELDS.includes(k))
        );

        if (Object.keys(updateData).length === 0) {
            return new Response(JSON.stringify({ error: 'no updatable fields provided' }), {
                status: 400,
                headers: JSON_HEADERS
            });
        }

        const { data, error } = await supabase
            .from(TABLE)
            .update(updateData)
            .eq('id', id)
            .select('*')
            .maybeSingle();

        if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 400,
                headers: JSON_HEADERS
            });
        }
        if (!data) {
            return new Response(JSON.stringify({ error: 'not found' }), {
                status: 404,
                headers: JSON_HEADERS
            });
        }
        return new Response(JSON.stringify(data), {
            status: 200,
            headers: JSON_HEADERS
        });
    }

    return new Response('Method Not Allowed', { status: 405 });
}


