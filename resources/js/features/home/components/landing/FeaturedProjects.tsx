import { StackedCarousel } from '@/shared/components';
import type { HomeProject } from '../../types';
import { FeaturedProjectPanel } from './FeaturedProjectPanel';

type FeaturedProjectsProps = {
  projects: HomeProject[];
};

export const FeaturedProjects = ({ projects }: FeaturedProjectsProps) => {
  return (
    <section
      aria-labelledby="featured-title"
      className="page-container py-16 lg:py-24"
    >
      <h2
        id="featured-title"
        className="text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        Proyectos destacados
      </h2>
      <p className="mt-3 text-muted-foreground">
        Trabajos de nuestros estudiantes que vale la pena conocer.
      </p>

      <div className="mt-10">
        <StackedCarousel
          items={projects}
          label="Proyectos destacados"
          getKey={(project) => project.id}
          getTitle={(project) => project.title}
          renderPanel={(project, { tone }) => (
            <FeaturedProjectPanel project={project} tone={tone} />
          )}
        />
      </div>
    </section>
  );
};
