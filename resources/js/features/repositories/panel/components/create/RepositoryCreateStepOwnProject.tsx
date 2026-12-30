import { ChoiceCardField } from '@/shared/components/form';
import type { RepositoryProjectOption } from '../../types/api';
import type { RepositoryCreateFormApi } from '../../types/repositoryCreateForm';
import { RepositoryCreateStep } from './RepositoryCreateStep';

type RepositoryCreateStepOwnProjectProps = {
  form: RepositoryCreateFormApi;
  isActive: boolean;
  projects: RepositoryProjectOption[];
};

/** Proyecto step of an academic user enrolled in several open periods. */
export const RepositoryCreateStepOwnProject = ({
  form,
  isActive,
  projects,
}: RepositoryCreateStepOwnProjectProps) => {
  // Another project has other eligible collaborators.
  const handleProjectChange = (key: string) => {
    form.setData((data) => ({ ...data, project_key: key, member_ids: [] }));
    form.clearErrors();
  };

  return (
    <RepositoryCreateStep
      title="¿Qué proyecto vas a registrar?"
      description="Estás inscrito en más de un periodo de proyecto. Los datos académicos salen de tu inscripción."
      isActive={isActive}
    >
      <ChoiceCardField
        name="project_option"
        legend="Proyecto"
        value={form.data.project_key}
        onValueChange={handleProjectChange}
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
};
