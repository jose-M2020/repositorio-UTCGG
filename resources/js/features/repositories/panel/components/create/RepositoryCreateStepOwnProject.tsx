import { ChoiceCardField } from '@/shared/components/form';
import type { RepositoryProjectOption } from '../../types/api';
import { RepositoryCreateStep } from './RepositoryCreateStep';

type RepositoryCreateStepOwnProjectProps = {
  isActive: boolean;
  projects: RepositoryProjectOption[];
  selected: RepositoryProjectOption;
  onSelect: (key: string) => void;
};

/** Proyecto step of an academic user enrolled in several open periods. */
export const RepositoryCreateStepOwnProject = ({
  isActive,
  projects,
  selected,
  onSelect,
}: RepositoryCreateStepOwnProjectProps) => (
  <RepositoryCreateStep
    title="¿Qué proyecto vas a registrar?"
    description="Estás inscrito en más de un periodo de proyecto. Los datos académicos salen de tu inscripción."
    isActive={isActive}
  >
    <ChoiceCardField
      name="project_option"
      legend="Proyecto"
      value={selected.key}
      onValueChange={onSelect}
      options={projects.map((project) => ({
        value: project.key,
        label: project.project_type_name,
        description: [
          project.period_name,
          project.career_name,
          project.education_level_name,
        ]
          .filter(Boolean)
          .join(' · '),
      }))}
    />
  </RepositoryCreateStep>
);
