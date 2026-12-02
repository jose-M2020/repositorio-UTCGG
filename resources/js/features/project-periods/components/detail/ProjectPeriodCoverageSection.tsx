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

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead className="bg-muted/40">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Carrera</th>
              <th className="px-3 py-2 text-left font-medium">Demanda</th>
              <th className="px-3 py-2 text-left font-medium">Proyectos</th>
              <th className="px-3 py-2 text-left font-medium">Con asesor</th>
              <th className="px-3 py-2 text-left font-medium">Sin asesor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {coverage.by_career.length > 0 ? (
              coverage.by_career.map((row) => (
                <tr key={row.career_id}>
                  <td className="px-3 py-2">{row.career_name}</td>
                  <td className="px-3 py-2">{row.demand}</td>
                  <td className="px-3 py-2">{row.repositories}</td>
                  <td className="px-3 py-2">{row.with_advisor}</td>
                  <td className="px-3 py-2">{row.without_advisor}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-6 text-center text-muted-foreground"
                >
                  Sin datos de cobertura.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
};
