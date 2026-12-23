import {
  DatePickerField,
  InputField,
  SelectField,
} from '@/shared/components/form';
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
  const academicPeriodLocked =
    isEdit && (defaults?.repositories_count ?? 0) > 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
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
        disabled={academicPeriodLocked}
        hint={
          academicPeriodLocked
            ? 'No se puede cambiar porque ya hay repositorios en este periodo.'
            : undefined
        }
        defaultValue={defaults?.academic_period_id?.toString() ?? ''}
        error={errors.academic_period_id}
        placeholder="Selecciona"
        fieldClassName={isEdit ? 'sm:col-span-2' : undefined}
        options={academicPeriods.map((period) => ({
          value: String(period.id),
          label: `${period.code} — ${period.name}`,
        }))}
      />

      {academicPeriodLocked ? (
        // A disabled select isn't sent, and the period is still required.
        <input
          type="hidden"
          name="academic_period_id"
          value={defaults?.academic_period_id}
        />
      ) : null}

      <InputField
        id="name"
        name="name"
        label="Nombre del periodo"
        defaultValue={defaults?.name ?? ''}
        error={errors.name}
        hint="Si se omite, se muestra tipo · periodo escolar."
      />
      <InputField
        id="advisor_default_capacity"
        name="advisor_default_capacity"
        label="Capacidad por defecto"
        type="number"
        min={1}
        defaultValue={defaults?.advisor_default_capacity ?? ''}
        error={errors.advisor_default_capacity}
        hint={`Si se deja vacío, se usa ${defaultAdvisorCapacity}.`}
      />

      <DatePickerField
        id="starts_at"
        name="starts_at"
        label="Inicio del periodo"
        defaultValue={defaults?.starts_at ?? ''}
        error={errors.starts_at}
        info="Sobrescribe la fecha de inicio del periodo escolar solo para este periodo de proyecto. Si lo dejas vacío, se hereda del periodo escolar seleccionado."
        placeholder="Selecciona inicio"
      />
      <DatePickerField
        id="ends_at"
        name="ends_at"
        label="Fin del periodo"
        defaultValue={defaults?.ends_at ?? ''}
        error={errors.ends_at}
        info="Sobrescribe la fecha de fin del periodo escolar solo para este periodo de proyecto. Si lo dejas vacío, se hereda del periodo escolar seleccionado."
        placeholder="Selecciona fin"
      />

      <DatePickerField
        id="enrollment_opens_at"
        name="enrollment_opens_at"
        label="Apertura automática"
        defaultValue={defaults?.enrollment_opens_at ?? ''}
        error={errors.enrollment_opens_at}
        info="Día en que el periodo pasa solo de borrador a abierto. Si la omites, abre el periodo de forma manual."
        placeholder="Selecciona apertura"
      />
      <DatePickerField
        id="enrollment_closes_at"
        name="enrollment_closes_at"
        label="Cierre de inscripción"
        defaultValue={defaults?.enrollment_closes_at ?? ''}
        error={errors.enrollment_closes_at}
        info="Último día para inscribir alumnos. Si la omites, no hay límite. No cierra el periodo: se cierra solo cuando termina."
        placeholder="Selecciona cierre"
      />
    </div>
  );
};
