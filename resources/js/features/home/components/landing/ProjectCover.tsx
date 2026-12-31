import { useState } from 'react';
import { BookOpenText } from 'lucide-react';
import type { HomeProject } from '../../types';

type ProjectCoverProps = {
  project: HomeProject;
};

/**
 * Whole cover, never cropped: covers can be screenshots or posters with text
 * near the edges. A blurred copy fills what the image leaves empty.
 */
export const ProjectCover = ({ project }: ProjectCoverProps) => {
  const [hasFailed, setHasFailed] = useState(false);

  if (!project.has_cover || hasFailed) {
    return (
      <div className="@container size-full bg-secondary text-secondary-foreground">
        <div className="flex size-full flex-col items-center justify-center gap-3 p-3 text-center">
          <BookOpenText
            className="size-8 @3xs:size-10"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          {/* In a thumbnail there is only room for the icon. */}
          <p className="hidden text-sm font-medium text-balance @3xs:line-clamp-3">
            {project.career ?? project.project_type ?? 'Proyecto académico'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative size-full overflow-hidden bg-muted">
      <img
        src={project.cover_url}
        alt=""
        loading="lazy"
        className="absolute inset-0 size-full scale-125 object-cover blur-xl will-change-transform"
      />
      <img
        src={project.cover_url}
        alt=""
        loading="lazy"
        onError={() => setHasFailed(true)}
        className="relative size-full object-contain"
      />
    </div>
  );
};
