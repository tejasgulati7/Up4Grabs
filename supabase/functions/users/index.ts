// supabase/functions/users/index.ts
/* global Deno */
// @ts-ignore
declare const Deno: any;
import { authenticateUser } from '../utils/auth.ts';
import { JSON_HEADERS } from '../utils/constants.ts';
import { handleUsers } from './handlers/users.ts';
import { handleUserById } from './handlers/user-by-id.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  try {
    const url = new URL(req.url);
    const pathname = url.pathname;

    const authResult = await authenticateUser(req);
    if (authResult instanceof Response) {
      return authResult;
    }
    const { userId } = authResult;

    const authHeader = req.headers.get('authorization') || '';
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    const token = tokenMatch ? tokenMatch[1] : null;

    const parts = pathname.split('/').filter(Boolean);
    const usersIdx = parts.lastIndexOf('users');
    const id = usersIdx >= 0 ? parts[usersIdx + 1] ?? null : null;

    if (!id && pathname.startsWith('/users')) {
      return await handleUsers(req, userId, token);
    }

    if (id) {
      return await handleUserById(req, id);
    }

    return new Response('Not Found', { status: 404 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: JSON_HEADERS
    });
  }
});
