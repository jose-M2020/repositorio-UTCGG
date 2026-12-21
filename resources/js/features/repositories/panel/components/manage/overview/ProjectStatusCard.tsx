import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/shared/components/ui';
import type {
  ReadinessAction,
  ReadinessItem,
  Repository,
} from '../../../../shared/types';
import { formatDate } from '../format';
import { ReadinessChecklist } from './ReadinessChecklist';

type ProjectStatusCardProps = {
  repository: Repository;
  readiness: ReadinessItem[];
  onAction?: (action: ReadinessAction) => void;
};

const summaryCopy = (items: ReadinessItem[]): string => {
  const requiredPending = items.filter((item) => item.required && !item.done).length;
  const recommendedPending = items.filter((item) => !item.required && !item.done).length;

  if (requiredPending > 0) {
    return requiredPending === 1
      ? 'Falta 1 requisito obligatorio.'
      : `Faltan ${requiredPending} requisitos obligatorios.`;
  }

  if (recommendedPending > 0) {
    return recommendedPending === 1
      ? 'Requisitos obligatorios completos. 1 recomendado pendiente.'
      : `Requisitos obligatorios completos. ${recommendedPending} recomendados pendientes.`;
  }

  return 'Todo listo.';
};

export const ProjectStatusCard = ({
  repository,
  readiness,
  onAction,
}: ProjectStatusCardProps) => {
  const total = readiness.length;
  const done = readiness.filter((item) => item.done).length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const files = repository.files ?? [];
  const publicCount = files.filter((file) => file.is_public).length;
  const createdAt = formatDate(repository.created_at);
  const updatedAt = formatDate(repository.updated_at);
  const meta: Array<[string, string]> = [
    [
      'Archivos',
      `${publicCount} públicos · ${files.length - publicCount} privados`,
    ],
  ];

  if (createdAt) {
    meta.push(['Creado', createdAt]);
  }

  if (updatedAt) {
    meta.push(['Actualizado', updatedAt]);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estado y preparación</CardTitle>
        <CardDescription>
          Lo que necesita el repositorio para estar completo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {total > 0 ? (
          <div className="space-y-2">
            <Progress value={percent}>
              <ProgressLabel>
                {done}/{total} completos
              </ProgressLabel>
              <ProgressValue />
            </Progress>
            <p className="text-xs text-muted-foreground">
              {summaryCopy(readiness)}
            </p>
          </div>
        ) : null}
        <ReadinessChecklist items={readiness} onAction={onAction} />
      </CardContent>
      <CardFooter>
        <dl className="grid w-full gap-2 text-xs">
          {meta.map(([label, value]) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-3"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right text-foreground tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </CardFooter>
    </Card>
  );
};
