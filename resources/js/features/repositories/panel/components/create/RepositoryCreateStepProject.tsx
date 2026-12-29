import { ChoiceCardField, SelectField } from '@/shared/components/form';
import type { RepositoryFormErrors } from '../../../shared/types';
import type { StaffCreateOptions } from '../../types/api';
import { PROJECT_LEAD_OPTIONS } from '../../constants/staffProject';
import type { StaffProject } from '../../types/staffProject';
import {
  needsLead,
  openPeriodsFor,
  requiresPeriod,
} from '../../utils/staffProject';
import { RepositoryCreateStep } from './RepositoryCreateStep';

type RepositoryCreateStepProjectProps = {
  errors: RepositoryFormErrors;
  isActive: boolean;
  options: StaffCreateOptions;
  project: StaffProject;
  onProjectChange: (project: StaffProject) => void;
};

const typeDescription = (type: StaffCreateOptions['project_types'][number]) =>
  [
    type.requires_period
      ? 'Con alumnos inscritos en un periodo.'
      : 'Sin periodo.',
    type.has_open_team ? 'Equipo de cualquier carrera.' : null,
  ]
    .filter(Boolean)
    .join(' ');

const mapOptions = (options: Record<string, string>) =>
  Object.entries(options).map(([value, label]) => ({ value, label }));

export const RepositoryCreateStepProject = ({
  errors,
  isActive,
  options,
  project,
  onProjectChange,
}: RepositoryCreateStepProjectProps) => {
  const hasType = project.projectType !== '';
  const withPeriod = requiresPeriod(project, options);
  const withLead = needsLead(project, options);
  const periods = openPeriodsFor(project.projectType, options);

  const handleTypeChange = (projectType: string) => {
    const typePeriods = openPeriodsFor(projectType, options);

    onProjectChange({
      ...project,
      projectType,
      periodId: typePeriods.length === 1 ? String(typePeriods[0].id) : '',
      lead: null,
    });
  };

  return (
    <RepositoryCreateStep
      title="Datos del proyecto"
      description="Después de crearlo, solo un administrador puede cambiar estos datos."
      isActive={isActive}
    >
      <input type="hidden" name="project_type" value={project.projectType} />
      <ChoiceCardField
        name="project_type_option"
        legend="Tipo de proyecto"
        legendVisuallyHidden={false}
        value={project.projectType}
        onValueChange={handleTypeChange}
        error={errors.project_type}
        options={options.project_types.map((type) => {
          const isClosed =
            type.requires_period &&
            openPeriodsFor(type.code, options).length === 0;

          return {
            value: type.code,
            label: type.name,
            description: isClosed
              ? 'No disponible: no hay un periodo de proyecto abierto.'
              : typeDescription(type),
            disabled: isClosed,
          };
        })}
      />

      {hasType && withPeriod ? (
        <SelectField
          id="project_period_id"
          name="project_period_id"
          label="Periodo de proyecto"
          required
          error={errors.project_period_id}
          value={project.periodId}
          onValueChange={(value) =>
            onProjectChange({ ...project, periodId: value ?? '', lead: null })
          }
          placeholder="Selecciona un periodo abierto"
          options={periods.map((period) => ({
            value: String(period.id),
            label: period.name,
          }))}
        />
      ) : null}

      {hasType && !withPeriod ? (
        <ChoiceCardField
          name="project_team"
          legend="¿Tendrá un alumno titular?"
          legendVisuallyHidden={false}
          value={
            project.withLead
              ? PROJECT_LEAD_OPTIONS.WITH_LEAD
              : PROJECT_LEAD_OPTIONS.WITHOUT_LEAD
          }
          onValueChange={(value) =>
            onProjectChange({
              ...project,
              withLead: value === PROJECT_LEAD_OPTIONS.WITH_LEAD,
              lead: null,
            })
          }
          options={[
            {
              value: PROJECT_LEAD_OPTIONS.WITH_LEAD,
              label: 'Sí',
              description: 'Lo eliges en Equipo. De él salen la carrera y el nivel.',
            },
            {
              value: PROJECT_LEAD_OPTIONS.WITHOUT_LEAD,
              label: 'No',
              description: 'Eliges aquí la carrera y el nivel.',
            },
          ]}
        />
      ) : null}

      {hasType && !withLead ? (
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id="career"
            name="career"
            label="Carrera"
            hint="Obligatoria cuando no hay alumno titular."
            required
            error={errors.career}
            value={project.career}
            onValueChange={(value) =>
              onProjectChange({ ...project, career: value ?? '' })
            }
            options={mapOptions(options.careers)}
          />
          <SelectField
            id="academic_degree"
            name="academic_degree"
            label="Nivel (opcional)"
            error={errors.academic_degree}
            value={project.level}
            onValueChange={(value) =>
              onProjectChange({ ...project, level: value ?? '' })
            }
            options={mapOptions(options.education_levels)}
          />
        </div>
      ) : null}
    </RepositoryCreateStep>
  );
};
