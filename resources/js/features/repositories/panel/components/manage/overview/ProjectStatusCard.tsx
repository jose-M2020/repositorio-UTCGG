import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { formatDate, formatDateRange, presentText } from '../format';
import { ReadinessChecklist } from './ReadinessChecklist';

type ProjectStatusCardProps = {
  repository: Repository;
};

type StatusRow = {
  label: string;
  value: string;
};

const statusRows = (repository: Repository): StatusRow[] => {
  const rows: StatusRow[] = [];
  const academicName = presentText(repository.academic_period?.name);
  const academicRange = formatDateRange(
    repository.academic_period?.starts_at,
    repository.academic_period?.ends_at,
  );
  const periodName = presentText(repository.project_period?.name);
  const periodRange = formatDateRange(
    repository.project_period?.starts_at,
    repository.project_period?.ends_at,
  );

  if (academicName) {
    rows.push({
      label: 'Periodo escolar',
      value: [academicName, academicRange, presentText(repository.academic_period?.status_label)]
        .filter(Boolean)
        .join(' · '),
    });
  }

  if (periodName) {
    rows.push({
      label: 'Periodo de proyecto',
      value: [periodName, periodRange, presentText(repository.project_period?.status_label)]
        .filter(Boolean)
        .join(' · '),
    });
  } else {
    rows.push({
      label: 'Periodo de proyecto',
      value: 'Sin periodo asignado',
    });
  }

  if (repository.term_number) {
    rows.push({
      label: 'Cuatrimestre',
      value: String(repository.term_number),
    });
  }

  rows.push({
    label: 'Plan de estudios',
    value: repository.in_plan ? 'Dentro del plan' : 'Fuera del plan',
  });

  const createdAt = formatDate(repository.created_at);
  const updatedAt = formatDate(repository.updated_at);

  if (createdAt) {
    rows.push({ label: 'Creado el', value: createdAt });
  }

  if (updatedAt) {
    rows.push({ label: 'Actualizado el', value: updatedAt });
  }

  const files = repository.files ?? [];

  if (files.length > 0) {
    const publicCount = files.filter((file) => file.is_public).length;
    const privateCount = files.length - publicCount;
    rows.push({
      label: 'Archivos',
      value: `${publicCount} públicos · ${privateCount} privados`,
    });
  }

  return rows;
};

export const ProjectStatusCard = ({ repository }: ProjectStatusCardProps) => {
  const rows = statusRows(repository);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estado</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="space-y-3">
          {rows.map((row) => (
            <div key={row.label} className="space-y-0.5">
              <dt className="text-xs text-muted-foreground">{row.label}</dt>
              <dd className="text-sm text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>
        <ReadinessChecklist items={repository.readiness ?? []} />
      </CardContent>
    </Card>
  );
};
