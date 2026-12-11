import type { CohortPreviewRow, CohortPreviewRowAction } from '../types/api';
import type { CohortPreviewRowStatus } from '../types';

const ACTION_LABELS: Record<CohortPreviewRowAction, string> = {
  advance_term: 'Sube de cuatrimestre',
  anchor_only: 'Solo cambia periodo',
  graduate_stage: 'Cierra etapa / egresa etapa',
  needs_decision: 'Requiere tu decisión',
  skip_excluded: 'Excluido por ti',
  skip_already_anchored: 'Omitido: ya está en el periodo destino',
  skip_no_next_term: 'Omitido: sin cuatrimestre siguiente',
  skip_destination_not_forward: 'Omitido: el destino no es posterior al ancla',
  skip_destination_gap: 'Omitido: el destino salta más de un periodo (corre periodo por periodo)',
};

export const formatTermOrdinal = (term: number): string => `${term}.º`;

export const formatTermTransition = (
  currentTerm: number,
  toTerm: number,
): string => {
  if (currentTerm === toTerm) {
    return `${formatTermOrdinal(currentTerm)} se queda`;
  }

  return `${formatTermOrdinal(currentTerm)} → ${formatTermOrdinal(toTerm)}`;
};

export const getActionLabel = (
  action: string,
  toTerm?: number,
): string => {
  if (action === 'advance_term' && typeof toTerm === 'number') {
    return `Sube a ${formatTermOrdinal(toTerm)}`;
  }

  if (action in ACTION_LABELS) {
    return ACTION_LABELS[action as CohortPreviewRowAction];
  }

  return action;
};

export const getRowStatus = (row: CohortPreviewRow): CohortPreviewRowStatus => {
  if (row.needs_decision || row.action === 'needs_decision') {
    return 'needs_decision';
  }

  if (
    row.action === 'skip_excluded' ||
    row.action === 'skip_already_anchored' ||
    row.action === 'skip_no_next_term' ||
    String(row.action).startsWith('skip_')
  ) {
    return 'skipped';
  }

  return 'will_update';
};

export const STATUS_LABELS: Record<CohortPreviewRowStatus, string> = {
  will_update: 'Se actualizará',
  needs_decision: 'Requiere decisión',
  skipped: 'Omitido',
};

type StatusBadgeProps = {
  variant: 'default' | 'secondary' | 'outline' | 'destructive';
  className?: string;
};

/**
 * Status chips: same family as before, but `will_update` uses soft primary
 * (tint) instead of solid `default` green that matches the CTA.
 */
export const STATUS_BADGE_PROPS: Record<CohortPreviewRowStatus, StatusBadgeProps> =
  {
    will_update: {
      variant: 'outline',
      className:
        'border-primary/20 bg-primary/10 text-primary dark:bg-primary/15',
    },
    needs_decision: { variant: 'destructive' },
    skipped: { variant: 'secondary' },
  };

export const isRowSelectable = (row: CohortPreviewRow): boolean => {
  const status = getRowStatus(row);
  return status === 'will_update' || status === 'needs_decision';
};

export const modeExampleLabel = (mode: 'advance' | 'confirm'): string =>
  mode === 'advance' ? 'N.º → (N+1).º' : 'N.º se queda en N.º';
