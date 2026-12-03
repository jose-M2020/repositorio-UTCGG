import { useEffect, useRef, useState } from 'react';
import { preview } from '@/actions/App/Http/Controllers/ProjectPeriodParticipantController';
import { postJson } from '@/shared/lib/csrf';
import type {
  PreviewCandidate,
  PreviewFilters,
  PreviewResponse,
} from '../types/enrollmentPreview';

type UsePreviewCandidatesOptions = {
  periodId: number;
  enabled: boolean;
  filters: PreviewFilters;
  perPage?: number;
  debounceMs?: number;
};

type NormalizedPreviewFilters = {
  career_id: number | null;
  current_term: number | null;
  generation: string | null;
  plan_aligned: boolean;
  q: string | null;
};

const normalizeFilters = (filters: PreviewFilters): NormalizedPreviewFilters => ({
  career_id: filters.career_id ?? null,
  current_term: filters.current_term ?? null,
  generation: filters.generation?.trim() || null,
  plan_aligned: Boolean(filters.plan_aligned),
  q: filters.q?.trim() || null,
});

const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException
    ? error.name === 'AbortError'
    : error instanceof Error && error.name === 'AbortError';

export const usePreviewCandidates = ({
  periodId,
  enabled,
  filters,
  perPage = 40,
  debounceMs = 250,
}: UsePreviewCandidatesOptions) => {
  const [candidates, setCandidates] = useState<PreviewCandidate[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const normalizedFilters = normalizeFilters(filters);
  const filterKey = JSON.stringify(normalizedFilters);

  const load = async (nextPage: number, append: boolean) => {
    const currentRequest = ++requestId.current;
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const payload = await postJson<PreviewResponse>(
        preview.url(periodId),
        {
          ...normalizedFilters,
          page: nextPage,
          per_page: perPage,
        },
        { signal: controller.signal },
      );

      if (currentRequest !== requestId.current) {
        return null;
      }

      setCandidates((current) =>
        append ? [...current, ...payload.data] : payload.data,
      );
      setPage(payload.meta.current_page);
      setLastPage(payload.meta.last_page);
      setTotal(payload.meta.total);

      return payload;
    } catch (loadError) {
      if (isAbortError(loadError) || currentRequest !== requestId.current) {
        return null;
      }
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'No se pudo cargar la lista.',
      );
      if (!append) {
        setCandidates([]);
        setPage(1);
        setLastPage(1);
        setTotal(0);
      }
      return null;
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void load(1, false);
    }, debounceMs);

    return () => {
      window.clearTimeout(timeout);
      abortControllerRef.current?.abort();
    };
    // Filters are tracked via filterKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, periodId, filterKey, perPage, debounceMs]);

  const loadMore = () => {
    if (!enabled || loading || loadingMore || page >= lastPage) {
      return;
    }
    void load(page + 1, true);
  };

  const retry = () => {
    if (!enabled) {
      return;
    }
    void load(1, false);
  };

  const reset = () => {
    requestId.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setCandidates([]);
    setPage(1);
    setLastPage(1);
    setTotal(0);
    setLoading(false);
    setLoadingMore(false);
    setError(null);
  };

  return {
    candidates,
    page,
    lastPage,
    total,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    loadMore,
    retry,
    reset,
  };
};
