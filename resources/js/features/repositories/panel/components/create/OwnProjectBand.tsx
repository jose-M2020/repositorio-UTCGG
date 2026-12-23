import { ChoiceCardField } from '@/shared/components/form';
import type { RepositoryProjectOption } from '../../types/api';

type OwnProjectBandProps = {
  projects: RepositoryProjectOption[];
  selected: RepositoryProjectOption;
  onSelect: (key: string) => void;
};

const detailsOf = (project: RepositoryProjectOption) =>
  [
    project.period_name,
    project.career_name,
    project.education_level_name,
    project.generation,
  ]
    .filter(Boolean)
    .join(' · ');

/** Read-only project data, or a choice when the user has several projects. */
export const OwnProjectBand = ({
  projects,
  selected,
  onSelect,
}: OwnProjectBandProps) => (
  <div className="border-b border-border bg-muted/20 px-6 py-4">
    {projects.length > 1 ? (
      <ChoiceCardField
        name="project_option"
        legend="Elige tu proyecto"
        legendVisuallyHidden={false}
        value={selected.key}
        onValueChange={onSelect}
        options={projects.map((project) => ({
          value: project.key,
          label: project.project_type_name,
          description: detailsOf(project),
        }))}
      />
    ) : (
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">
          {selected.project_type_name}
        </span>
        {detailsOf(selected) ? ` · ${detailsOf(selected)}` : null}
      </p>
    )}
    <input type="hidden" name="project_type" value={selected.project_type} />
    {selected.project_period_id ? (
      <input
        type="hidden"
        name="project_period_id"
        value={selected.project_period_id}
      />
    ) : null}
  </div>
);
