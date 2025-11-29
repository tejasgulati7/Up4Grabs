import { handleSearch } from './handlers/search.ts';
import { authenticateUser } from '../utils/auth.ts';
import { JSON_HEADERS } from '../utils/constants.ts';

export const handler = async (req: any) => {
    if (req.method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: JSON_HEADERS
        });
    }

    try {
        const url = new URL(req.url);
        const pathname = url.pathname;

        const authResult = await authenticateUser(req);
        if (authResult instanceof Response) {
            return authResult;
        }
        const { userId } = authResult;

        if (pathname === '/search') {
            return await handleSearch(req, userId);
        }

        return new Response('Not Found', {
            status: 404
        });
    } catch (err) {
        console.error(err);
        return new Response(JSON.stringify({
            error: 'Internal Server Error'
        }), {
            status: 500,
            headers: JSON_HEADERS
        });
    }
};

if (import.meta.main) {
    Deno.serve(handler);
}

