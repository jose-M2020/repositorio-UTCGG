import { CheckboxField, InputField, SelectField } from '@/shared/components/form';
import type {
  CurriculumRequirementFormErrors,
  CurriculumRequirementFormValues,
  ProjectTypeOption,
} from '../../types';

type CurriculumRequirementFormFieldsProps = {
  errors: CurriculumRequirementFormErrors;
  projectTypes: ProjectTypeOption[];
  lastTermNumber: number;
  defaults?: CurriculumRequirementFormValues;
};

export const CurriculumRequirementFormFields = ({
  errors,
  projectTypes,
  lastTermNumber,
  defaults,
}: CurriculumRequirementFormFieldsProps) => {
  const typeOptions = projectTypes.map((type) => ({
    value: String(type.id),
    label: `${type.code} — ${type.name}`,
  }));

  return (
    <div className="space-y-4">
      <SelectField
        id="project_type_id"
        name="project_type_id"
        label="Tipo de proyecto"
        required
        options={typeOptions}
        placeholder="Selecciona un tipo"
        defaultValue={defaults?.project_type_id}
        error={errors.project_type_id}
      />

      <InputField
        id="term_number"
        name="term_number"
        label="Cuatrimestre"
        type="number"
        min={1}
        max={lastTermNumber}
        required
        defaultValue={defaults?.term_number ?? 1}
        error={errors.term_number}
        hint={`Debe estar entre 1 y ${lastTermNumber}.`}
      />

      <CheckboxField
        id="is_mandatory"
        name="is_mandatory"
        label="Requisito obligatorio"
        description="Si aplica, el alumno debe cumplirlo para avanzar en el plan."
        defaultChecked={defaults?.is_mandatory ?? true}
        error={errors.is_mandatory}
      />

      <InputField
        id="notes"
        name="notes"
        label="Notas"
        defaultValue={defaults?.notes ?? ''}
        error={errors.notes}
        hint="Opcional. Aclaraciones para coordinacion academica."
      />
    </div>
  );
};