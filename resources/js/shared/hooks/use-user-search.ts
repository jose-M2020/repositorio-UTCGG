import { useEffect, useState } from 'react';
import { search as searchUsers } from '@/actions/App/Http/Controllers/UserController';
export type SearchableUser = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name?: string | null;
  email: string;
  roles?: Array<{ name: string }>;
};

export type UserSearchResponse = {
  data: SearchableUser[];
  current_page: number;
  last_page: number;
};

type UseUserSearchOptions = {
  /** Spatie role filter forwarded to users.search. */
  role?: 'student' | 'teacher';
  /** Team search: students of the repository's careers that aren't members. */
  repositorySlug?: string;
  pageSize?: number;
};

const DEBOUNCE_MS = 300;

/** Paginated users.search with debounce. Loads the first page on mount. */
export const useUserSearch = ({
  role,
  repositorySlug,
  pageSize = 20,
}: UseUserSearchOptions = {}) => {
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [items, setItems] = useState<SearchableUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(
      async () => {
        setLoading(true);
        setError(null);

        try {
          const response = await fetch(
            searchUsers.url(repositorySlug, {
              query: {
                query: term.trim(),
                page,
                per_page: pageSize,
                ...(role ? { role } : {}),
              },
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

          const payload = (await response.json()) as UserSearchResponse;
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
  }, [term, page, role, repositorySlug, pageSize]);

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
