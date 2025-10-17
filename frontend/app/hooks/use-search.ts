import { useCallback, useEffect, useState } from 'react';
import { useSearchListings, type Listing } from './use-search-listings';

const DEBOUNCE_MS = 300;

export function useSearch(initialQuery = '') {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const search = useSearchListings();

  useEffect(() => {
    if (!query.trim())
    {
      setResults([]);
      setError(null);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try
      {
        const data = await search({ q: query });
        setResults(data);
      } catch (err)
      {
        setError(err as Error);
        setResults([]);
      } finally
      {
        setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [query, search]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setError(null);
  }, []);

  return {
    query,
    setQuery,
    results,
    loading,
    error,
    clearSearch,
  };
}

export default useSearch;