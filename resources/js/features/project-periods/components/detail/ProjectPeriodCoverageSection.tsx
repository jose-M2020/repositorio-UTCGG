import { CoverageByCareerTable } from '../list/CoverageByCareerTable';
import type { PeriodCoverage } from '../../types';
import { SectionCard } from './SectionCard';

type ProjectPeriodCoverageSectionProps = {
  coverage: PeriodCoverage;
};

export const ProjectPeriodCoverageSection = ({
  coverage,
}: ProjectPeriodCoverageSectionProps) => {
  return (
    <SectionCard
      title="Cobertura"
      description="Demanda y asignación de asesores por carrera."
      actions={
        <span className="text-sm text-muted-foreground">
          Capacidad sugerida: {coverage.suggested_capacity}
        </span>
      }
    >
      {coverage.alerts.length > 0 ? (
        <ul className="space-y-1 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
          {coverage.alerts.map((alert) => (
            <li key={alert}>{alert}</li>
          ))}
        </ul>
      ) : null}

      <CoverageByCareerTable rows={coverage.by_career} />
    </SectionCard>
  );
};
