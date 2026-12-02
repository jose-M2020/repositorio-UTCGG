import type { ProjectPeriodItem } from '../../types';
import { SectionCard } from './SectionCard';

type DetailItemProps = {
  label: string;
  value: string;
};

const DetailItem = ({ label, value }: DetailItemProps) => {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
};

type ProjectPeriodOverviewSectionProps = {
  period: ProjectPeriodItem;
};

export const ProjectPeriodOverviewSection = ({
  period,
}: ProjectPeriodOverviewSectionProps) => {
  const hasAutoWindow =
    Boolean(period.enrollment_opens_at) && Boolean(period.enrollment_closes_at);

  const autoWindowLabel = hasAutoWindow
    ? `${period.enrollment_opens_at} — ${period.enrollment_closes_at}`
    : 'Manual (sin ventana programada)';

  return (
    <SectionCard
      title="Datos del periodo"
      description="Periodo escolar, fechas y capacidad por defecto."
    >
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DetailItem
          label="Periodo escolar"
          value={
            period.academic_period
              ? `${period.academic_period_code ? `${period.academic_period_code} — ` : ''}${period.academic_period}`
              : '—'
          }
        />
        <DetailItem label="Tipo de proyecto" value={period.project_type ?? '—'} />
        <DetailItem
          label="Fechas del periodo"
          value={`${period.effective_starts_at ?? '—'} — ${period.effective_ends_at ?? '—'}`}
        />
        <DetailItem label="Apertura / cierre automático" value={autoWindowLabel} />
        <DetailItem
          label="Capacidad por defecto"
          value={String(period.effective_default_capacity)}
        />
        <DetailItem
          label="Inscritos / repositorios"
          value={`${period.participants_count ?? 0} / ${period.repositories_count ?? 0}`}
        />
      </dl>
    </SectionCard>
  );
};
