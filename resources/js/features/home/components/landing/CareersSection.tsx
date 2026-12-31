import { Link } from '@inertiajs/react';
import { index } from '@/actions/App/Http/Controllers/RepositoryController';
import { formatCount } from '../../lib/format';
import type { HomeCareer } from '../../types';

type CareersSectionProps = {
  careers: HomeCareer[];
};

export const CareersSection = ({ careers }: CareersSectionProps) => {
  return (
    <section aria-labelledby="careers-title" className="bg-card">
      <div className="page-container py-16 lg:py-24">
        <h2
          id="careers-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Áreas de estudio
        </h2>
        <p className="mt-3 text-muted-foreground">
          Consulta los proyectos publicados de cada carrera.
        </p>

        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-y-10">
          {careers.map((career) => (
            <li key={career.code}>
              <Link
                href={index.url({ query: { career: [career.code] } })}
                className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <img
                  src={career.image}
                  alt=""
                  width={800}
                  height={533}
                  loading="lazy"
                  className="aspect-3/2 w-full rounded-lg bg-muted object-cover"
                />
                <span className="mt-3 block font-semibold text-pretty underline-offset-4 group-hover:text-primary group-hover:underline sm:text-lg">
                  {career.name}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground tabular-nums">
                  {career.public_projects_count > 0
                    ? formatCount(
                        career.public_projects_count,
                        'proyecto',
                        'proyectos',
                      )
                    : 'Sin proyectos publicados'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
