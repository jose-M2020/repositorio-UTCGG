import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { Badge } from '@/shared/components/ui/badge';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { useState } from 'react';
import type { CohortPreviewRow } from '../types/api';
import {
  formatTermTransition,
  getActionLabel,
  getRowStatus,
  isRowSelectable,
  STATUS_LABELS,
} from '../utils/actionLabels';

type StudentReviewListProps = {
  rows: CohortPreviewRow[];
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
};

export const StudentReviewList = ({
  rows,
  rowSelection,
  onRowSelectionChange,
}: StudentReviewListProps) => {
  const [search, setSearch] = useState('');

  const filtered = rows.filter((row) => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return [row.full_name, row.student_number ?? '']
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  const handleToggle = (row: CohortPreviewRow, checked: boolean) => {
    if (!isRowSelectable(row)) {
      return;
    }

    const id = String(row.student_profile_id);
    onRowSelectionChange((previous) => {
      const next: RowSelectionState = { ...previous };
      if (checked) {
        next[id] = true;
      } else {
        delete next[id];
      }
      return next;
    });
  };

  return (
    <div className="space-y-3 md:hidden" role="list" aria-label="Alumnos a revisar">
      <Input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar por nombre o matrícula…"
        aria-label="Buscar alumnos"
      />

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
          Ningún alumno cumple el filtro actual.
        </p>
      ) : (
        filtered.map((row) => {
          const id = String(row.student_profile_id);
          const status = getRowStatus(row);
          const selectable = isRowSelectable(row);
          const selected = Boolean(rowSelection[id]);

          return (
            <article
              key={id}
              role="listitem"
              className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={selected}
                  disabled={!selectable}
                  onCheckedChange={(checked) =>
                    handleToggle(row, Boolean(checked))
                  }
                  aria-label={`Seleccionar a ${row.full_name}`}
                  className="mt-1"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {row.full_name}
                  </p>
                  {row.student_number ? (
                    <p className="text-xs text-slate-500">{row.student_number}</p>
                  ) : null}
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {formatTermTransition(row.current_term, row.to_term)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {getActionLabel(row.action, row.to_term)}
                  </p>
                  <Badge
                    variant={
                      status === 'needs_decision'
                        ? 'destructive'
                        : status === 'skipped'
                          ? 'secondary'
                          : 'default'
                    }
                  >
                    {STATUS_LABELS[status]}
                  </Badge>
                </div>
              </div>
            </article>
          );
        })
      )}
    </div>
  );
};
