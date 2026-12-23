import { ChoiceCardField, SelectField } from '@/shared/components/form';
import type { RepositoryFormErrors } from '../../../shared/types';
import type { StaffCreateOptions } from '../../types/api';
import { PROJECT_LEAD_OPTIONS } from '../../constants/staffProject';
import type { StaffProject } from '../../types/staffProject';
import { needsLead, requiresPeriod } from '../../utils/staffProject';
import { CandidatePicker } from './CandidatePicker';
import { RepositoryCreateStep } from './RepositoryCreateStep';

type RepositoryCreateStepProjectProps = {
  errors: RepositoryFormErrors;
  isActive: boolean;
  options: StaffCreateOptions;
  project: StaffProject;
  onProjectChange: (project: StaffProject) => void;
};

const mapOptions = (options: Record<string, string>) =>
  Object.entries(options).map(([value, label]) => ({ value, label }));

export const RepositoryCreateStepProject = ({
  errors,
  isActive,
  options,
  project,
  onProjectChange,
}: RepositoryCreateStepProjectProps) => {
  const withPeriod = requiresPeriod(project, options);
  const withLead = needsLead(project, options);
  const periods = options.periods.filter(
    (period) => period.project_type === project.projectType,
  );
  const canPickLead =
    project.projectType !== '' &&
    withLead &&
    (!withPeriod || project.periodId !== '');
  const periodId = withPeriod ? Number(project.periodId) : null;

  return (
    <RepositoryCreateStep
      title="Proyecto"
      description="Define el tipo de proyecto y de dónde salen sus datos académicos."
      isActive={isActive}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <SelectField
          id="project_type"
          name="project_type"
          label="Tipo de proyecto"
          required
          error={errors.project_type}
          value={project.projectType}
          onValueChange={(value) =>
            onProjectChange({
              ...project,
              projectType: value ?? '',
              periodId: '',
              lead: null,
            })
          }
          options={options.project_types.map((type) => ({
            value: type.code,
            label: type.name,
          }))}
        />

        {withPeriod ? (
          <SelectField
            id="project_period_id"
            name="project_period_id"
            label="Periodo de proyecto"
            required
            error={errors.project_period_id}
            value={project.periodId}
            onValueChange={(value) =>
              onProjectChange({
                ...project,
                periodId: value ?? '',
                lead: null,
              })
            }
            placeholder={
              periods.length > 0
                ? 'Selecciona un periodo abierto'
                : 'No hay periodos abiertos'
            }
            options={periods.map((period) => ({
              value: String(period.id),
              label: period.name,
            }))}
          />
        ) : null}
      </div>

      {project.projectType !== '' && !withPeriod ? (
        <ChoiceCardField
          name="project_team"
          legend="¿El proyecto tiene un alumno titular?"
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
              label: 'Con alumno',
              description: 'Los datos académicos se toman de su perfil.',
            },
            {
              value: PROJECT_LEAD_OPTIONS.WITHOUT_LEAD,
              label: 'Sin alumno',
              description: 'Tú eliges la carrera y el nivel del proyecto.',
            },
          ]}
        />
      ) : null}

      {canPickLead ? (
        <div className="space-y-2">
          <div>
            <p className="text-sm font-medium text-foreground">
              Alumno titular
            </p>
            <p className="text-xs text-muted-foreground">
              De este alumno se toman la carrera, el nivel y la generación. Al
              resto del equipo lo agregas en Colaboradores.
            </p>
          </div>
          <CandidatePicker
            key={`${project.projectType}-${project.periodId}`}
            filters={{ periodId }}
            label="Alumno titular"
            name="lead_user_id"
            selectedIds={project.lead ? [project.lead.id] : []}
            onSelectedChange={([id], candidates) =>
              onProjectChange({
                ...project,
                lead:
                  candidates.find((candidate) => candidate.id === id) ?? null,
              })
            }
            emptyText={
              withPeriod
                ? 'No hay alumnos inscritos sin proyecto en este periodo.'
                : 'No hay alumnos disponibles con esa búsqueda.'
            }
          />
          {errors.lead_user_id ? (
            <p
              role="alert"
              className="text-[0.8rem] font-medium text-destructive"
            >
              {errors.lead_user_id}
            </p>
          ) : null}
        </div>
      ) : null}

      {project.projectType !== '' && !withLead ? (
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id="career"
            name="career"
            label="Carrera"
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
