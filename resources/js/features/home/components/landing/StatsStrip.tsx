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

/** Closes the hero: a full-width band right below it, in its own color. */
export const StatsStrip = ({ stats }: StatsStripProps) => {
  return (
    <section
      aria-label="El repositorio en cifras"
      className="bg-accent text-brand dark:text-accent-foreground"
    >
      <dl className="page-container grid grid-cols-2 gap-x-6 gap-y-8 py-8 lg:grid-cols-4 lg:py-10">
        {statLabels.map(({ key, label }) => (
          <div key={key} className="flex flex-col-reverse justify-end">
            <dt className="mt-1.5 text-sm font-medium">{label}</dt>
            <dd className="text-4xl leading-none font-semibold tracking-tight tabular-nums sm:text-5xl">
              {formatNumber(stats[key])}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
