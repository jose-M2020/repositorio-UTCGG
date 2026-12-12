import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useState } from 'react';
import { SelectField } from '@/shared/components/form';
import { Badge } from '@/shared/components/ui/badge';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { BOUNDARY_DECISION_ITEMS } from '../constants/boundaryDecisions';
import type { CohortPreviewRowStatus, StageBoundaryDecision } from '../types';
import type { CohortPreviewRow } from '../types/api';
import {
  formatTermTransition,
  getActionLabel,
  getRowStatus,
  isRowSelectable,
  STATUS_BADGE_PROPS,
  STATUS_LABELS,
} from '../utils/actionLabels';
import { formatStageBoundaryLabel } from '../utils/stageLabels';

type StudentReviewListProps = {
  rows: CohortPreviewRow[];
  rowSelection: RowSelectionState;
  boundaryDecisions: Record<number, StageBoundaryDecision>;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  onBoundaryDecisionChange: (
    studentProfileId: number,
    decision: StageBoundaryDecision | null,
  ) => void;
};

type StatusFilter = 'all' | CohortPreviewRowStatus;

const STATUS_FILTER_OPTIONS: Array<{
  value: StatusFilter;
  label: string;
}> = [
  { value: 'all', label: 'Todos' },
  { value: 'will_update', label: STATUS_LABELS.will_update },
  { value: 'needs_decision', label: STATUS_LABELS.needs_decision },
  { value: 'skipped', label: STATUS_LABELS.skipped },
];

export const StudentReviewList = ({
  rows,
  rowSelection,
  boundaryDecisions,
  onRowSelectionChange,
  onBoundaryDecisionChange,
}: StudentReviewListProps) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filtered = rows.filter((row) => {
    if (statusFilter !== 'all' && getRowStatus(row) !== statusFilter) {
      return false;
    }

    const query = search.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return [row.full_name, row.student_number ?? '', row.generation ?? '']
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
    <div
      className="space-y-3 md:hidden"
      role="list"
      aria-label="Alumnos a revisar"
    >
      <div className="flex flex-col gap-2">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nombre o matrícula…"
          aria-label="Buscar alumnos"
        />
        <Select
          items={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onValueChange={(value) => {
            if (
              value === 'all' ||
              value === 'will_update' ||
              value === 'needs_decision' ||
              value === 'skipped'
            ) {
              setStatusFilter(value);
            }
          }}
        >
          <SelectTrigger
            className="h-10 w-full"
            aria-label="Filtrar por estado"
          >
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
          Ningún alumno cumple el filtro actual.
        </p>
      ) : (
        filtered.map((row) => {
          const id = String(row.student_profile_id);
          const status = getRowStatus(row);
          const selectable = isRowSelectable(row);
          const selected = Boolean(rowSelection[id]);
          const stageLabel = formatStageBoundaryLabel(
            row.stage_name,
            row.stage_code,
          );
          const needsDecision = status === 'needs_decision';

          return (
            <article
              key={id}
              role="listitem"
              className="rounded-xl border border-border bg-card p-3"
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
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="space-y-1">
                    <p className="font-medium text-foreground">
                      {row.full_name}
                    </p>
                    {row.student_number ? (
                      <p className="text-xs text-muted-foreground">
                        {row.student_number}
                      </p>
                    ) : null}
                    {row.generation ? (
                      <p className="text-xs text-muted-foreground">
                        Generación {row.generation}
                      </p>
                    ) : null}
                    {row.career_code || row.career_name ? (
                      <p className="text-xs text-muted-foreground">
                        {[row.career_code, row.career_name]
                          .filter(Boolean)
                          .join(' — ')}
                      </p>
                    ) : null}
                    <p className="text-sm text-foreground/80">
                      {formatTermTransition(row.current_term, row.to_term)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getActionLabel(row.action, row.to_term)}
                    </p>
                    {row.at_stage_boundary || stageLabel ? (
                      <p className="text-xs text-muted-foreground">
                        {row.at_stage_boundary
                          ? `Fin de ${stageLabel ?? 'etapa'}`
                          : `${stageLabel} · En curso`}
                      </p>
                    ) : null}
                    <Badge
                      variant={STATUS_BADGE_PROPS[status].variant}
                      className={STATUS_BADGE_PROPS[status].className}
                    >
                      {STATUS_LABELS[status]}
                    </Badge>
                  </div>

                  {needsDecision ? (
                    <SelectField
                      id={`boundary-decision-mobile-${row.student_profile_id}`}
                      label="Decisión de etapa"
                      hideLabel
                      options={BOUNDARY_DECISION_ITEMS}
                      value={boundaryDecisions[row.student_profile_id] ?? null}
                      onValueChange={(value) =>
                        onBoundaryDecisionChange(
                          row.student_profile_id,
                          value as StageBoundaryDecision | null,
                        )
                      }
                      placeholder="Elegir decisión"
                      triggerClassName="h-9"
                      aria-label={`Decisión para ${row.full_name}`}
                    />
                  ) : null}
                </div>
              </div>
            </article>
          );
        })
      )}
    </div>
  );
};
