import { useState, useEffect } from 'react';
import { useSearchListings, type Listing, type SearchParams } from './use-search-listings';

export function useSearchState(initialQuery?: string, category?: string) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useSearchListings();

  useEffect(() => {
    if (!initialQuery?.trim() && !category)
    {
      setListings([]);
      setError(null);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try
      {
        const params: SearchParams = {};
        if (initialQuery?.trim())
        {
          params.q = initialQuery.trim();
        }
        if (category && category !== 'all')
        {
          params.category_path = category;
        }
        console.log('Fetching search results with params:', params);

        const results = await search(params);
        setListings(results);
      } catch (err)
      {
        console.error('Search error:', err);
        setError(err instanceof Error ? err.message : 'Error fetching search results');
        setListings([]);
      } finally
      {
        setLoading(false);
      }
    };

    fetchResults();
  }, [initialQuery, category, search]);

  return { listings, loading, error };
}

export default useSearchState;