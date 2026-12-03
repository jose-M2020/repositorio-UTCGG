import { useEffect, useId, useRef, useState } from 'react';
import { search } from '@/actions/App/Http/Controllers/UserController';
import { Button, Input } from '@/shared/components/ui';
import { formatUserName } from '@/shared/lib';

export type SearchableUser = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name?: string | null;
  email: string;
  roles?: Array<{ name: string }>;
};

type UserSearchPickerProps = {
  mode: 'email' | 'id';
  selected: SearchableUser[];
  onChange: (users: SearchableUser[]) => void;
  max?: number;
  label?: string;
  /** Spatie role filter forwarded to users.search (`student` | `teacher`). */
  role?: 'student' | 'teacher';
  description?: string;
  /** Skip these user ids in results (e.g. already enrolled). */
  excludeIds?: number[];
  /** Minimum characters before searching. Use 0 to browse on focus. */
  minQueryLength?: number;
  /** Render hidden inputs for form posts. */
  includeHiddenInputs?: boolean;
};

type SearchResponse = {
  data: SearchableUser[];
  current_page: number;
  last_page: number;
};

export const UserSearchPicker = ({
  mode,
  selected,
  onChange,
  max = 8,
  label = 'Buscar colaboradores',
  role,
  description,
  excludeIds = [],
  minQueryLength = 2,
  includeHiddenInputs = true,
}: UserSearchPickerProps) => {
  const listId = useId();
  const resultsRef = useRef<HTMLUListElement | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchableUser[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const excluded = new Set([...excludeIds, ...selected.map((user) => user.id)]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < minQueryLength && !(minQueryLength === 0 && hasSearched)) {
      if (trimmed.length < minQueryLength) {
        setResults([]);
        setLastPage(1);
      }
      if (minQueryLength > 0) {
        return;
      }
      if (!hasSearched) {
        return;
      }
    }

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          search.url(undefined, {
            query: {
              query: trimmed,
              page,
              ...(role ? { role } : {}),
            },
          }),
          {
            headers: {
              Accept: 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
          },
        );

        if (!response.ok) {
          throw new Error('No se pudo buscar usuarios.');
        }

        const payload = (await response.json()) as SearchResponse;
        const next = payload.data.filter((user) => !excluded.has(user.id));
        setResults((current) => (page === 1 ? next : [...current, ...next]));
        setLastPage(payload.last_page);
      } catch (fetchError) {
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : 'Error de búsqueda',
        );
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => window.clearTimeout(timeout);
    // excluded is derived each render; depend on stable primitives
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, page, role, minQueryLength, hasSearched, excludeIds.join(','), selected.map((u) => u.id).join(',')]);

  const handleSelect = (user: SearchableUser) => {
    if (selected.some((item) => item.id === user.id)) {
      return;
    }

    if (selected.length >= max) {
      setError(`Máximo ${max} seleccionados.`);
      return;
    }

    onChange([...selected, user]);
    setResults((current) => current.filter((item) => item.id !== user.id));
  };

  const handleRemove = (userId: number) => {
    onChange(selected.filter((user) => user.id !== userId));
  };

  const handleResultsScroll = () => {
    const node = resultsRef.current;
    if (!node || loading || page >= lastPage) {
      return;
    }

    const remaining = node.scrollHeight - node.scrollTop - node.clientHeight;
    if (remaining < 48) {
      setPage((current) => current + 1);
    }
  };

  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <label
          htmlFor={listId}
          className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          {label}
        </label>
        {description ? (
          <p className="text-[0.8rem] text-muted-foreground">{description}</p>
        ) : null}
        <Input
          id={listId}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
            setHasSearched(true);
          }}
          onFocus={() => {
            if (minQueryLength === 0) {
              setHasSearched(true);
            }
          }}
          placeholder="Buscar por nombre, apellido o correo"
          aria-label={label}
          autoComplete="off"
        />
      </div>

      {error ? (
        <p className="text-[0.8rem] font-medium text-destructive">{error}</p>
      ) : null}
      {loading && results.length === 0 ? (
        <p className="text-[0.8rem] text-muted-foreground">Buscando...</p>
      ) : null}

      {results.length > 0 ? (
        <ul
          ref={resultsRef}
          onScroll={handleResultsScroll}
          className="max-h-48 overflow-y-auto rounded-lg border border-border bg-card"
        >
          {results.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={() => handleSelect(user)}
              >
                <span className="font-medium text-foreground">
                  {formatUserName(user)}
                </span>
                <span className="text-muted-foreground">{user.email}</span>
              </button>
            </li>
          ))}
          {loading ? (
            <li className="px-3 py-2 text-xs text-muted-foreground">
              Cargando más...
            </li>
          ) : null}
          {!loading && page < lastPage ? (
            <li className="border-t border-border p-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setPage((current) => current + 1)}
              >
                Cargar más
              </Button>
            </li>
          ) : null}
        </ul>
      ) : null}

      {selected.length > 0 ? (
        <ul className="max-h-40 space-y-2 overflow-y-auto">
          {selected.map((user) => (
            <li
              key={user.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{formatUserName(user)}</p>
                <p className="truncate text-muted-foreground">{user.email}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleRemove(user.id)}
                aria-label={`Quitar a ${user.first_name}`}
              >
                Quitar
              </Button>
              {includeHiddenInputs ? (
                <input
                  type="hidden"
                  name={mode === 'email' ? 'member_emails[]' : 'user_ids[]'}
                  value={mode === 'email' ? user.email : user.id}
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};
