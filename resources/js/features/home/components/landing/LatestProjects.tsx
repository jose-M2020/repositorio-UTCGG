import { Link } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/RepositoryController';
import { formatAuthors } from '../../lib/format';
import type { HomeProject } from '../../types';

type LatestProjectsProps = {
  projects: HomeProject[];
};

const PROJECT_LINK_CLASS =
  'underline-offset-4 group-hover:text-primary group-hover:underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring';

const getContext = (project: HomeProject) =>
  [project.project_type, project.career].filter(Boolean).join(' · ');

/** The newest project in large, the next ones in a column beside it. */
export const LatestProjects = ({ projects }: LatestProjectsProps) => {
  const [lead, ...others] = projects;

  return (
    <section
      aria-labelledby="latest-title"
      className="page-container py-16 lg:py-24"
    >
      <h2
        id="latest-title"
        className="text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        Añadido recientemente
      </h2>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <article className="group relative">
          <img
            src={lead.cover_url}
            alt=""
            width={1280}
            height={720}
            loading="lazy"
            className="aspect-video w-full rounded-xl bg-muted object-cover"
          />
          <p className="mt-5 text-sm text-muted-foreground">
            {getContext(lead)}
          </p>
          <h3 className="mt-1.5 text-2xl leading-tight font-semibold tracking-tight text-pretty sm:text-3xl">
            <Link href={show.url(lead.slug)} className={PROJECT_LINK_CLASS}>
              {lead.title}
            </Link>
          </h3>
          <p className="mt-3 line-clamp-2 leading-relaxed text-pretty text-muted-foreground">
            {lead.description}
          </p>
          {lead.authors.length > 0 ? (
            <p className="mt-3 text-sm font-medium">
              Por {formatAuthors(lead.authors)}
            </p>
          ) : null}
        </article>

        {others.length > 0 ? (
          <ul className="divide-y divide-border border-y border-border lg:grid lg:auto-rows-fr">
            {others.map((project) => (
              <li
                key={project.id}
                className="group relative grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
              >
                <img
                  src={project.cover_url}
                  alt=""
                  width={1280}
                  height={720}
                  loading="lazy"
                  className="aspect-4/3 w-full rounded-lg bg-muted object-cover"
                />
                <div className="min-w-0">
                  <p className="line-clamp-1 text-sm text-muted-foreground">
                    {getContext(project)}
                  </p>
                  <h3 className="mt-1 text-lg leading-snug font-semibold text-pretty">
                    <Link
                      href={show.url(project.slug)}
                      className={PROJECT_LINK_CLASS}
                    >
                      {project.title}
                    </Link>
                  </h3>
                  {project.authors.length > 0 ? (
                    <p className="mt-1.5 line-clamp-1 text-sm text-muted-foreground">
                      {formatAuthors(project.authors)}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
};
