import { supabase } from './supabase.ts';
import { JSON_HEADERS } from './constants.ts';
export async function authenticateUser(req) {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '');
    if (!token) {
        return new Response(JSON.stringify({
        error: 'Missing Authorization header'
        }), {
        status: 401,
        headers: JSON_HEADERS
        });
    }
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) {
        return new Response(JSON.stringify({
        error: 'Invalid token'
        }), {
        status: 401,
        headers: JSON_HEADERS
        });
    }
    return {
        userId: userData.user.id
    };
}
