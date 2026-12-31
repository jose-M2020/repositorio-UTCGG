import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { index } from '@/actions/App/Http/Controllers/RepositoryController';
import { cn } from '@/shared/lib/cn';
import { formatCount } from '../../lib/format';
import type { HomeCareer } from '../../types';

type CareersSectionProps = {
  careers: HomeCareer[];
};

const CARD_CLASS =
  'flex h-full items-center gap-4 rounded-3xl bg-card p-4 sm:gap-5 dark:bg-background';

const CareerContent = ({ career }: { career: HomeCareer }) => (
  <>
    {/* White in both themes: logos are drawn for a light background. */}
    <span className="flex h-20 w-28 shrink-0 items-center justify-center rounded-xl bg-white p-2.5">
      <img
        src={career.image}
        alt=""
        loading="lazy"
        className="size-full object-contain"
      />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block leading-snug font-semibold text-pretty wrap-break-word underline-offset-4 group-hover:underline">
        {career.name}
      </span>
      <span className="mt-1 block text-sm text-muted-foreground tabular-nums">
        {career.public_projects_count > 0
          ? formatCount(career.public_projects_count, 'proyecto', 'proyectos')
          : 'Aún sin proyectos'}
      </span>
    </span>
  </>
);

export const CareersSection = ({ careers }: CareersSectionProps) => {
  return (
    <section aria-labelledby="careers-title" className="bg-sidebar-accent">
      <div className="page-container py-16 lg:py-24">
        <h2
          id="careers-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Áreas de estudio
        </h2>
        <p className="mt-3">
          Consulta los proyectos publicados de cada carrera.
        </p>

        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {careers.map((career) => (
            <li key={career.code}>
              {career.public_projects_count > 0 ? (
                <Link
                  href={index.url({ query: { career: [career.code] } })}
                  className={cn(
                    CARD_CLASS,
                    'group transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                  )}
                >
                  <CareerContent career={career} />
                  <ArrowRight
                    className="mr-1 size-5 shrink-0 text-primary transition-transform motion-safe:group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                // Not a link: it would lead to an empty list.
                <div className={CARD_CLASS}>
                  <CareerContent career={career} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
