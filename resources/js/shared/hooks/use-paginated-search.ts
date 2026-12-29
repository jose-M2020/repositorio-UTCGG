import { useEffect, useState } from 'react';
import type { PaginatedResponse } from '../types/api';

const DEBOUNCE_MS = 300;

const withParams = (url: string, params: Record<string, string>) => {
  const target = new URL(url, window.location.origin);
  Object.entries(params).forEach(([key, value]) =>
    target.searchParams.set(key, value),
  );

  return target.toString();
};

/**
 * Debounced search over a paginated JSON endpoint that accepts `query`, `page`
 * and `per_page`. Loads the first page on mount. When `url` changes for the
 * same component, give it a `key` so the list starts over.
 */
export const usePaginatedSearch = <T>(url: string, pageSize = 20) => {
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [items, setItems] = useState<T[]>([]);
  // Starts loading: the first page is on its way, the list isn't empty yet.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(
      async () => {
        setLoading(true);
        setError(null);

        try {
          const response = await fetch(
            withParams(url, {
              query: term.trim(),
              page: String(page),
              per_page: String(pageSize),
            }),
            {
              headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
              },
              credentials: 'same-origin',
              signal: controller.signal,
            },
          );

          if (!response.ok) {
            throw new Error('No se pudo buscar usuarios.');
          }

          const payload = (await response.json()) as PaginatedResponse<T>;
          setItems((current) =>
            page === 1 ? payload.data : [...current, ...payload.data],
          );
          setLastPage(payload.last_page);
        } catch (fetchError) {
          if (!controller.signal.aborted) {
            setError(
              fetchError instanceof Error
                ? fetchError.message
                : 'Error de búsqueda',
            );
          }
        } finally {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        }
      },
      page === 1 ? DEBOUNCE_MS : 0,
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [url, term, page, pageSize]);

  const search = (value: string) => {
    setTerm(value);
    setPage(1);
  };

  const loadMore = () => {
    if (!loading && page < lastPage) {
      setPage((current) => current + 1);
    }
  };

  return { items, loading, error, hasMore: page < lastPage, search, loadMore };
};
