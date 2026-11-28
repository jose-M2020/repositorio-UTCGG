import { InputField, SelectField } from '@/shared/components/form';
import type {
  AcademicPeriodOption,
  ProjectPeriodItem,
  ProjectTypeOption,
} from '../../types';

type ProjectPeriodFormFieldsProps = {
  errors: Record<string, string>;
  projectTypes: ProjectTypeOption[];
  academicPeriods: AcademicPeriodOption[];
  defaults?: Partial<ProjectPeriodItem>;
  isEdit?: boolean;
  defaultAdvisorCapacity: number;
};

export const ProjectPeriodFormFields = ({
  errors,
  projectTypes,
  academicPeriods,
  defaults,
  isEdit = false,
  defaultAdvisorCapacity,
}: ProjectPeriodFormFieldsProps) => {
  return (
    <div className="space-y-4">
      {!isEdit ? (
        <SelectField
          id="project_type_id"
          name="project_type_id"
          label="Tipo de proyecto"
          required
          defaultValue={defaults?.project_type_id?.toString() ?? ''}
          error={errors.project_type_id}
          placeholder="Selecciona"
          options={projectTypes.map((type) => ({
            value: String(type.id),
            label: type.name,
          }))}
        />
      ) : null}

      <SelectField
        id="academic_period_id"
        name="academic_period_id"
        label="Periodo escolar"
        required
        defaultValue={defaults?.academic_period_id?.toString() ?? ''}
        error={errors.academic_period_id}
        placeholder="Selecciona"
        options={academicPeriods.map((period) => ({
          value: String(period.id),
          label: `${period.code} — ${period.name}`,
        }))}
      />

      <InputField
        id="name"
        name="name"
        label="Nombre del periodo (opcional)"
        defaultValue={defaults?.name ?? ''}
        error={errors.name}
        hint="Si se omite, se muestra tipo · periodo escolar."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="starts_at"
          name="starts_at"
          label="Inicio (opcional)"
          type="date"
          defaultValue={defaults?.starts_at ?? ''}
          error={errors.starts_at}
          hint="Sustituye las fechas del periodo escolar."
        />
        <InputField
          id="ends_at"
          name="ends_at"
          label="Fin (opcional)"
          type="date"
          defaultValue={defaults?.ends_at ?? ''}
          error={errors.ends_at}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="enrollment_opens_at"
          name="enrollment_opens_at"
          label="Apertura de inscripcion"
          type="date"
          defaultValue={defaults?.enrollment_opens_at ?? ''}
          error={errors.enrollment_opens_at}
        />
        <InputField
          id="enrollment_closes_at"
          name="enrollment_closes_at"
          label="Cierre de inscripcion"
          type="date"
          defaultValue={defaults?.enrollment_closes_at ?? ''}
          error={errors.enrollment_closes_at}
        />
      </div>

      <InputField
        id="advisor_default_capacity"
        name="advisor_default_capacity"
        label="Capacidad por defecto"
        type="number"
        min={1}
        defaultValue={defaults?.advisor_default_capacity ?? ''}
        error={errors.advisor_default_capacity}
        hint={`Si se deja vacio, se usa ${defaultAdvisorCapacity}.`}
      />
    </div>
  );
};