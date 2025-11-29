// supabase/functions/users/index.ts
/* global Deno */
// @ts-ignore
declare const Deno: any;
import { authenticateUser } from '../utils/auth.ts';
import { JSON_HEADERS } from '../utils/constants.ts';
import { handleUsers } from './handlers/users.ts';
import { handleUserById } from './handlers/user-by-id.ts';
import { handleUserStats } from './handlers/user-stats.ts';

export const handler = async (req: any) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        ...JSON_HEADERS,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
      }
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

    const parts = pathname.split('/').filter(Boolean);
    const usersIdx = parts.lastIndexOf('users');
    const id = usersIdx >= 0 ? parts[usersIdx + 1] ?? null : null;
    const subpath = usersIdx >= 0 ? parts[usersIdx + 2] ?? null : null;

    if (!id && pathname.startsWith('/users')) {
      return await handleUsers(req, userId);
    }

    if (id && subpath === 'stats') {
      return await handleUserStats(req, userId, id);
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
};

if (import.meta.main) {
  Deno.serve(handler);
}

