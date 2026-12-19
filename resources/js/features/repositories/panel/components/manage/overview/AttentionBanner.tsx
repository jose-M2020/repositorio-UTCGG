import { CircleAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle, Button } from '@/shared/components/ui';
import {
  READINESS_ACTIONS,
  READINESS_KEYS,
  type ReadinessAction,
  type ReadinessItem,
} from '../../../../shared/types';

type AttentionBannerProps = {
  items: ReadinessItem[];
  onAction: (action: ReadinessAction) => void;
};

const COPY: Record<ReadinessItem['key'], string> = {
  [READINESS_KEYS.PERIOD]:
    'Este repositorio no tiene periodo de proyecto asignado.',
  [READINESS_KEYS.ACADEMIC_ADVISOR]:
    'Falta el asesor académico, requerido para este tipo de proyecto.',
  [READINESS_KEYS.BUSINESS_ADVISOR]:
    'Falta el asesor empresarial, recomendado para este tipo de proyecto.',
  [READINESS_KEYS.BA_CONFIRMED]:
    'El asesor empresarial aún no confirma su participación.',
  [READINESS_KEYS.DOCUMENTS]: 'Todavía no hay documentos cargados.',
};

const ACTION_LABELS: Record<ReadinessAction, string> = {
  [READINESS_ACTIONS.ASSIGN_ADVISOR]: 'Asignar',
  [READINESS_ACTIONS.ATTACH_BUSINESS_ADVISOR]: 'Agregar',
  [READINESS_ACTIONS.UPLOAD_FILE]: 'Subir archivo',
};

export const AttentionBanner = ({ items, onAction }: AttentionBannerProps) => {
  const pending = items.filter((item) => item.required && !item.done);

  if (pending.length === 0) {
    return null;
  }

  return (
    <Alert>
      <CircleAlert aria-hidden="true" />
      <AlertTitle>Pendientes de este repositorio</AlertTitle>
      <AlertDescription>
        <ul className="space-y-2">
          {pending.map((item) => (
            <li
              key={item.key}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <span>{COPY[item.key]}</span>
              {item.action ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onAction(item.action as ReadinessAction)}
                >
                  {ACTION_LABELS[item.action]}
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
};
