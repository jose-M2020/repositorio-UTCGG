import type { RepositoryProjectOption } from '../../types/api';

type OwnProjectBandProps = {
  project: RepositoryProjectOption;
};

/** Project of an academic user who has only one: nothing to choose. */
export const OwnProjectBand = ({ project }: OwnProjectBandProps) => (
  <p className="border-b border-border px-6 py-4 text-sm text-muted-foreground">
    <span className="font-medium text-foreground">
      {project.project_type_name}
    </span>
    {[project.period_name, project.career_name]
      .filter(Boolean)
      .map((detail) => ` · ${detail}`)}
  </p>
);
