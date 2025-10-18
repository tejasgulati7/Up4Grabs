import { useAuth } from "@/lib/auth-context";
import { useCallback } from "react";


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
export function useSearchListings() {
  const { auth } = useAuth();

  return useCallback(async (params: SearchParams): Promise<Listing[]> => {
    try
    {
      const anyParams = params as any;
      const fullUrl = anyParams._fullUrl as string | undefined;
      const baseUrl = anyParams._baseUrl as string | undefined;
      const url = fullUrl ? fullUrl : buildQuery(params, baseUrl);

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
        },
      });

      if (!res.ok)
      {
        const text = await res.text();
        throw new Error(`Search request failed: ${res.status} ${text}`);
      }

      const data = await res.json();
      return data as Listing[];
    } catch (error)
    {
      console.error('Search error:', error);
      throw error;
    }
  }, [auth.accessToken]);
}
export default useSearchListings;
