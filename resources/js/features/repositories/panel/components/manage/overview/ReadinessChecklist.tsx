import { CircleCheck, CircleDashed } from 'lucide-react';
import { cn } from 'cn';
import { Badge, Button } from '@/shared/components/ui';
import type { ReadinessAction, ReadinessItem } from '../../../../shared/types';
import { READINESS_ACTION_LABELS } from './AttentionBanner';

type ReadinessChecklistProps = {
  items: ReadinessItem[];
  onAction?: (action: ReadinessAction) => void;
};

export const ReadinessChecklist = ({
  items,
  onAction,
}: ReadinessChecklistProps) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => {
        const pendingAction = !item.done && item.action && onAction ? item.action : null;

        return (
          <li key={item.key} className="flex items-center gap-2 py-2 text-sm">
            {item.done ? (
              <CircleCheck
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
            ) : (
              <CircleDashed
                className={cn(
                  'size-4 shrink-0',
                  item.required ? 'text-destructive' : 'text-muted-foreground',
                )}
                aria-hidden="true"
              />
            )}
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  'block',
                  item.done ? 'text-muted-foreground' : 'text-foreground',
                )}
              >
                {item.label}
              </span>
              <span className="sr-only">
                {item.done ? 'Listo' : 'Pendiente'}
              </span>
            </span>
            {pendingAction ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onAction?.(pendingAction)}
              >
                {READINESS_ACTION_LABELS[pendingAction]}
              </Button>
            ) : item.done ? (
              <Badge variant="ghost" className="text-primary">
                Listo
              </Badge>
            ) : item.required ? (
              <Badge variant="destructive">Requerido</Badge>
            ) : (
              <Badge variant="outline">Recomendado</Badge>
            )}
          </li>
        );
      })}
    </ul>
  );
};
