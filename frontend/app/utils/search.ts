export type SearchParams = {
  q?: string;
  category_path?: string;
  limit?: number;
  offset?: number;
};

export type Listing = {
  id: string | number;
  title: string;
  description?: string;
  image_url?: string;
  distance?: string;
  posted_at?: string;
  [k: string]: any;
};

const DEFAULT_LIMIT = 20;

function buildQuery(params: SearchParams, baseUrl?: string) {
  console.log('Building query with params:', params, 'and baseUrl:', baseUrl);
  const origin = baseUrl ?? 'https://lkoqfuyydutxtxrxubxd.supabase.co';
  const url = new URL('/functions/v1/search', origin);
  if (params.q) url.searchParams.set('q', params.q);
  if (params.category_path) url.searchParams.set('category_path', params.category_path);
  url.searchParams.set('limit', String(params.limit ?? DEFAULT_LIMIT));
  url.searchParams.set('offset', String(params.offset ?? 0));
  return url.toString();
}

export async function searchListings(params: SearchParams): Promise<Listing[]> {
  const anyParams = params as any;
  const fullUrl = anyParams._fullUrl as string | undefined;
  const baseUrl = anyParams._baseUrl as string | undefined;

  const url = fullUrl ? fullUrl : buildQuery(params, baseUrl);
  const TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6ImhBM213TW9GeWVoeGVPRkoiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2xrb3FmdXl5ZHV0eHR4cnh1YnhkLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIxOTE2MzkzZS1hY2YwLTQ3YmYtYmMyYi1jNDViNTA2NGQxNjYiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzYwNzM4MDkzLCJpYXQiOjE3NjA3MzQ0OTMsImVtYWlsIjoiemFpbmhtb3VzdGFmYUBnbWFpbC5jb20iLCJwaG9uZSI6IiIsImFwcF9tZXRhZGF0YSI6eyJwcm92aWRlciI6ImVtYWlsIiwicHJvdmlkZXJzIjpbImVtYWlsIl19LCJ1c2VyX21ldGFkYXRhIjp7ImNpdHkiOiJNb250cmVhbCIsImRpc3BsYXlOYW1lIjoiVGVzdGVyIiwiZW1haWwiOiJ6YWluaG1vdXN0YWZhQGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaG9uZV92ZXJpZmllZCI6ZmFsc2UsInB1YmxpY0NlbnRlciI6ZmFsc2UsInN1YiI6IjE5MTYzOTNlLWFjZjAtNDdiZi1iYzJiLWM0NWI1MDY0ZDE2NiJ9LCJyb2xlIjoiYXV0aGVudGljYXRlZCIsImFhbCI6ImFhbDEiLCJhbXIiOlt7Im1ldGhvZCI6InBhc3N3b3JkIiwidGltZXN0YW1wIjoxNzYwNzM0NDkzfV0sInNlc3Npb25faWQiOiIwMGZjYzIwNy0xNmYxLTQyNjAtOWM3My02Yjc2MTg5ZDgyMTciLCJpc19hbm9ueW1vdXMiOmZhbHNlfQ.UaX3SapK7M7FFOeUMYto3T0WDilsp_YXzv2XpU_MbSU'
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  if (!res.ok)
  {
    const text = await res.text();
    throw new Error(`Search request failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  console.log('Search response data:', data);
  return data as Listing[];
}

export default searchListings;
