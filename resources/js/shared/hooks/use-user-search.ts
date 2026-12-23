import { search as searchUsers } from '@/actions/App/Http/Controllers/UserController';
import type { SearchableUser } from '../types/api';
import { usePaginatedSearch } from './use-paginated-search';

type UseUserSearchOptions = {
  /** Spatie role filter forwarded to users.search. */
  role?: 'student' | 'teacher';
  /** Team search: students of the repository's careers that aren't members. */
  repositorySlug?: string;
  pageSize?: number;
};

/** Paginated users.search with debounce. Loads the first page on mount. */
export const useUserSearch = ({
  role,
  repositorySlug,
  pageSize = 20,
}: UseUserSearchOptions = {}) =>
  usePaginatedSearch<SearchableUser>(
    searchUsers.url(repositorySlug, { query: role ? { role } : {} }),
    pageSize,
  );
