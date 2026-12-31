import { formatNumber } from '../../lib/format';
import type { HomeStats } from '../../types';

type StatsStripProps = {
  stats: HomeStats;
};

const statLabels: Array<{ key: keyof HomeStats; label: string }> = [
  { key: 'projects', label: 'Proyectos publicados' },
  { key: 'documents', label: 'Documentos para consulta' },
  { key: 'authors', label: 'Estudiantes autores' },
  { key: 'careers', label: 'Carreras con proyectos' },
];

export const StatsStrip = ({ stats }: StatsStripProps) => {
  return (
    <section
      aria-label="El repositorio en cifras"
      className="border-b border-border bg-card"
    >
      <dl className="page-container grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4 lg:py-12">
        {statLabels.map(({ key, label }) => (
          <div
            key={key}
            className="flex flex-col-reverse justify-end border-l-2 border-primary pl-4 sm:pl-5"
          >
            <dt className="mt-1.5 text-sm text-muted-foreground">{label}</dt>
            <dd className="text-4xl leading-none font-semibold tracking-tight text-brand tabular-nums sm:text-5xl dark:text-foreground">
              {formatNumber(stats[key])}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
