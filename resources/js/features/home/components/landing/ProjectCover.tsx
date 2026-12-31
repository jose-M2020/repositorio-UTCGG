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
      <div className="flex size-full flex-col items-center justify-center gap-3 bg-secondary p-6 text-center text-secondary-foreground">
        <BookOpenText
          className="size-10"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="line-clamp-3 text-sm font-medium text-balance">
          {project.career ?? project.project_type ?? 'Proyecto académico'}
        </p>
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
