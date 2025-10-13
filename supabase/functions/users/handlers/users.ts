import { supabase } from '../../utils/supabase.ts';
import { JSON_HEADERS } from '../../utils/constants.ts';

const TABLE = 'User';

export async function handleUsers(req: Request, userId: string, token: string | null): Promise<Response> {
    if (req.method === 'GET') {
        return new Response(null, { status: 204 });
    }

    if (req.method === 'POST') {
        let displayName = 'New User';

        if (token) {
            const { data: userData } = await supabase.auth.getUser(token);
            const email = userData?.user?.email ?? null;
            if (email && typeof email === 'string') {
                const namePart = email.split('@')[0];
                if (namePart) displayName = namePart;
            }
        }

        const payload = {
            id: userId,
            displayName,
            role: 'user',
            ratingAvg: 0,
            ratingCount: 0,
            createdAt: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from(TABLE)
            .upsert([payload], { onConflict: 'id' })
            .select('*')
            .maybeSingle();

        if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 400,
                headers: JSON_HEADERS
            });
        }

        return new Response(JSON.stringify(data ?? null), {
            status: 200,
            headers: JSON_HEADERS
        });
    }

    return new Response('Method Not Allowed', { status: 405 });
}


