import { ChoiceCardField, SelectField } from '@/shared/components/form';
import { PROJECT_LEAD_OPTIONS } from '../../constants/staffProject';
import type { StaffCreateOptions } from '../../types/api';
import type {
  RepositoryCreateData,
  RepositoryCreateFormApi,
} from '../../types/repositoryCreateForm';
import {
  needsLead,
  openPeriodsFor,
  requiresPeriod,
} from '../../utils/staffProject';
import { RepositoryCreateStep } from './RepositoryCreateStep';

type RepositoryCreateStepProjectProps = {
  form: RepositoryCreateFormApi;
  isActive: boolean;
  options: StaffCreateOptions;
};

const EMPTY_TEAM = { lead: null, member_ids: [] };

const typeDescription = (type: StaffCreateOptions['project_types'][number]) =>
  [
    type.requires_period
      ? 'Con alumnos inscritos en un periodo.'
      : 'Sin periodo.',
    type.has_open_team ? 'Equipo de cualquier carrera.' : null,
  ]
    .filter(Boolean)
    .join(' ');

/** Keeps the cards in even rows: 2 or 4 by two, the rest by three. */
const typeColumns = (count: number) => (count === 3 || count > 4 ? 3 : 2);

const mapOptions = (options: Record<string, string>) =>
  Object.entries(options).map(([value, label]) => ({ value, label }));

export const RepositoryCreateStepProject = ({
  form,
  isActive,
  options,
}: RepositoryCreateStepProjectProps) => {
  const { data, errors } = form;
  const hasType = data.project_type !== '';
  const withPeriod = requiresPeriod(data.project_type, options);
  const withLead = needsLead(data, options);
  const periods = openPeriodsFor(data.project_type, options);

  // These fields depend on each other: a change leaves their errors outdated.
  const change = (changes: Partial<RepositoryCreateData>) => {
    form.setData((current) => ({ ...current, ...changes }));
    form.clearErrors();
  };

  // Each choice decides who can be the lead or collaborate.
  const handleTypeChange = (next: string) => {
    const typePeriods = openPeriodsFor(next, options);

    change({
      project_type: next,
      project_period_id:
        typePeriods.length === 1 ? String(typePeriods[0].id) : '',
      ...EMPTY_TEAM,
    });
  };

  const handlePeriodChange = (next: string | null) =>
    change({ project_period_id: next ?? '', ...EMPTY_TEAM });

  const handleWithLeadChange = (next: string) =>
    change({
      with_lead: next === PROJECT_LEAD_OPTIONS.WITH_LEAD,
      ...EMPTY_TEAM,
    });

  const handleCareerChange = (next: string | null) =>
    change({ career: next ?? '', member_ids: [] });

  return (
    <RepositoryCreateStep
      title="Datos del proyecto"
      description="Después de crearlo, solo un administrador puede cambiar estos datos."
      isActive={isActive}
    >
      <ChoiceCardField
        name="project_type_option"
        legend="Tipo de proyecto"
        legendVisuallyHidden={false}
        columns={typeColumns(options.project_types.length)}
        value={data.project_type}
        onValueChange={handleTypeChange}
        error={errors.project_type}
        options={options.project_types.map((option) => {
          const isClosed =
            option.requires_period &&
            openPeriodsFor(option.code, options).length === 0;

          return {
            value: option.code,
            label: option.name,
            description: isClosed
              ? 'No disponible: no hay un periodo de proyecto abierto.'
              : typeDescription(option),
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
          value={data.project_period_id}
          onValueChange={handlePeriodChange}
          placeholder="Selecciona un periodo abierto"
          options={periods.map(({ id, name }) => ({
            value: String(id),
            label: name,
          }))}
        />
      ) : null}

      {hasType && !withPeriod ? (
        <ChoiceCardField
          name="project_team"
          legend="¿Tendrá un alumno titular?"
          legendVisuallyHidden={false}
          value={
            data.with_lead
              ? PROJECT_LEAD_OPTIONS.WITH_LEAD
              : PROJECT_LEAD_OPTIONS.WITHOUT_LEAD
          }
          onValueChange={handleWithLeadChange}
          options={[
            {
              value: PROJECT_LEAD_OPTIONS.WITH_LEAD,
              label: 'Sí',
              description: 'Lo eliges en el paso Equipo.',
            },
            {
              value: PROJECT_LEAD_OPTIONS.WITHOUT_LEAD,
              label: 'No',
              description: 'Eliges la carrera y el nivel.',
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
            required
            error={errors.career}
            value={data.career}
            onValueChange={handleCareerChange}
            options={mapOptions(options.careers)}
          />
          <SelectField
            id="academic_degree"
            name="academic_degree"
            label="Nivel (opcional)"
            error={errors.academic_degree}
            value={data.academic_degree}
            onValueChange={(next) => change({ academic_degree: next ?? '' })}
            options={mapOptions(options.education_levels)}
          />
        </div>
      ) : null}
    </RepositoryCreateStep>
  );
};
