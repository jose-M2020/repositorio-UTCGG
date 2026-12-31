import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { show } from '@/actions/App/Http/Controllers/RepositoryController';
import type { StackTone } from '@/shared/components';
import { cn } from '@/shared/lib/cn';
import { summarize } from '../../lib/text';
import type { HomeProject } from '../../types';
import { ProjectCover } from './ProjectCover';

type FeaturedProjectPanelProps = {
  project: HomeProject;
  tone: StackTone;
};

const VISIBLE_AUTHORS = 2;
/** Longer titles take three lines, so the summary gives one up. */
const TWO_LINE_TITLE_LENGTH = 44;

/**
 * Open card of the featured stack. Its container is the card, not the window:
 * cover on top when narrow, beside the text from @xl.
 */
export const FeaturedProjectPanel = ({
  project,
  tone,
}: FeaturedProjectPanelProps) => {
  const hasLongTitle = project.title.length > TWO_LINE_TITLE_LENGTH;
  const hiddenAuthors = project.authors.length - VISIBLE_AUTHORS;

  return (
    <div className="flex h-full flex-col @xl:grid @xl:grid-cols-[minmax(0,1fr)_40%]">
      <div className="p-3 pb-0 @xl:order-last @xl:h-full @xl:min-h-0 @xl:p-4 @xl:pl-0">
        <div className="aspect-video overflow-hidden rounded-3xl @xl:aspect-auto @xl:h-full">
          <ProjectCover project={project} />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-start p-5 @xl:p-7">
        {project.project_type ? (
          <p className="max-w-full truncate rounded-md border border-current px-2 py-0.5 text-xs font-medium">
            {project.project_type}
          </p>
        ) : null}
        {project.career || project.year ? (
          <p className="mt-3 line-clamp-2 text-sm">
            {[project.career, project.year].filter(Boolean).join(' · ')}
          </p>
        ) : null}
        <h3 className="mt-2 line-clamp-3 max-w-full text-2xl leading-tight font-semibold tracking-tight text-pretty wrap-break-word @xl:text-3xl @xl:leading-tight">
          {project.title}
        </h3>
        <p
          className={cn(
            'mt-3 max-w-full text-base leading-relaxed wrap-break-word',
            hasLongTitle ? 'line-clamp-4' : 'line-clamp-5',
          )}
        >
          {summarize(project.description, hasLongTitle ? 200 : 240)}
        </p>

        {/* Pinned to the bottom, so the button never moves between cards. */}
        <div className="mt-auto flex max-w-full flex-col items-start pt-4">
          {project.authors.length > 0 ? (
            <p className="line-clamp-1 text-sm font-medium">
              Por {project.authors.slice(0, VISIBLE_AUTHORS).join(', ')}
              {hiddenAuthors > 0 ? (
                <>
                  <span aria-hidden="true"> +{hiddenAuthors}</span>
                  <span className="sr-only"> y {hiddenAuthors} más</span>
                </>
              ) : null}
            </p>
          ) : null}
          <Link
            href={show.url(project.slug)}
            aria-label={`Ver proyecto: ${project.title}`}
            className={cn(
              'mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2',
              tone.action,
            )}
          >
            Ver proyecto
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};
