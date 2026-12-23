import { CircleAlert } from 'lucide-react';
import { Button } from '@/shared/components/ui';
import {
  READINESS_ACTIONS,
  READINESS_KEYS,
  type ReadinessAction,
  type ReadinessItem,
} from '../../../../shared/types';

type AttentionBannerProps = {
  items: ReadinessItem[];
  onAction: (action: ReadinessAction) => void;
  onShowDetails?: () => void;
};

export const READINESS_COPY: Record<ReadinessItem['key'], string> = {
  [READINESS_KEYS.PERIOD]:
    'Este repositorio no tiene periodo de proyecto asignado.',
  [READINESS_KEYS.ACADEMIC_ADVISOR]:
    'Falta el asesor académico, requerido para este tipo de proyecto.',
  [READINESS_KEYS.BUSINESS_ADVISOR]:
    'Falta el asesor empresarial, recomendado para este tipo de proyecto.',
  [READINESS_KEYS.BA_CONFIRMED]:
    'El asesor empresarial aún no confirma su participación.',
  [READINESS_KEYS.IMAGES]:
    'Falta una imagen de portada, requerida para hacerlo público.',
  [READINESS_KEYS.DOCUMENTS]: 'Todavía no hay documentos cargados.',
};

export const READINESS_ACTION_LABELS: Record<ReadinessAction, string> = {
  [READINESS_ACTIONS.ASSIGN_ADVISOR]: 'Asignar',
  [READINESS_ACTIONS.ATTACH_BUSINESS_ADVISOR]: 'Agregar',
  [READINESS_ACTIONS.UPLOAD_FILE]: 'Subir archivo',
  [READINESS_ACTIONS.UPLOAD_IMAGE]: 'Agregar imagen',
};

/**
 * Compact reminder shown outside the Resumen tab. The full checklist with
 * actions lives in the "Estado y preparación" card of the overview.
 */
export const AttentionBanner = ({
  items,
  onAction,
  onShowDetails,
}: AttentionBannerProps) => {
  const pending = items.filter((item) => item.required && !item.done);

  if (pending.length === 0) {
    return null;
  }

  const summary =
    pending.length === 1
      ? READINESS_COPY[pending[0].key]
      : `Faltan ${pending.length} requisitos: ${pending.map((item) => item.label).join(' · ')}.`;
  const nextAction = pending.find((item) => item.action)?.action;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm"
    >
      <CircleAlert
        className="size-4 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <p className="min-w-0 flex-1 text-foreground">{summary}</p>
      <div className="flex flex-wrap gap-2">
        {nextAction ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onAction(nextAction)}
          >
            {READINESS_ACTION_LABELS[nextAction]}
          </Button>
        ) : null}
        {onShowDetails ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onShowDetails}
          >
            Ver pendientes
          </Button>
        ) : null}
      </div>
    </div>
  );
};
