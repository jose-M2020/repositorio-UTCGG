import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { mine } from '@/actions/App/Http/Controllers/RepositoryController';
import type { RepositoryScope } from '../../shared/types';
import type { RepositoryListFilters } from '../types/api';

const SEARCH_DELAY_MS = 300;

const EMPTY_FILTERS: RepositoryListFilters = {
  search: '',
  career: '',
  project_type: '',
  education_level: '',
  visibility: '',
};

/** Filters live in the URL; only the text being typed is local. */
export const useRepositoryListFilters = (
  scope: RepositoryScope,
  filters: RepositoryListFilters,
) => {
  const [search, setSearch] = useState(filters.search);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const visit = (next: RepositoryListFilters) => {
    // A pending search is already part of `next`.
    clearTimeout(timer.current);
    router.get(
      mine.url({
        query: {
          scope,
          search: next.search.trim() || undefined,
          career: next.career || undefined,
          project_type: next.project_type || undefined,
          education_level: next.education_level || undefined,
          visibility: next.visibility || undefined,
        },
      }),
      {},
      { preserveState: true, preserveScroll: true, replace: true },
    );
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => visit({ ...filters, search: value }),
      SEARCH_DELAY_MS,
    );
  };

  const changeFilter = (
    key: Exclude<keyof RepositoryListFilters, 'search'>,
    value: string,
  ) => visit({ ...filters, search, [key]: value });

  const clearFilters = () => {
    setSearch('');
    visit(EMPTY_FILTERS);
  };

  return { search, changeSearch, changeFilter, clearFilters };
};
