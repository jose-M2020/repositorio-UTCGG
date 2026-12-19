import { Check, Circle } from 'lucide-react';
import { Badge } from '@/shared/components/ui';
import type { ReadinessItem } from '../../../../shared/types';

type ReadinessChecklistProps = {
  items: ReadinessItem[];
};

export const ReadinessChecklist = ({ items }: ReadinessChecklistProps) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.key} className="flex items-start gap-2 text-sm">
          {item.done ? (
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block text-foreground">{item.label}</span>
            <span className="sr-only">{item.done ? 'Listo' : 'Pendiente'}</span>
          </span>
          {item.required ? (
            <Badge variant={item.done ? 'secondary' : 'outline'}>
              {item.done ? 'Listo' : 'Requerido'}
            </Badge>
          ) : (
            <Badge variant="outline">{item.done ? 'Listo' : 'Recomendado'}</Badge>
          )}
        </li>
      ))}
    </ul>
  );
};
