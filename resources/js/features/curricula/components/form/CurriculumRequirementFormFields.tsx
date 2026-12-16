import { CheckboxField, InputField, SelectField } from '@/shared/components/form';
import type {
  CurriculumRequirementFormErrors,
  CurriculumRequirementFormValues,
  ProjectTypeOption,
} from '../../types';

type TermOption = {
  value: string;
  label: string;
};

type CurriculumRequirementFormFieldsProps = {
  errors: CurriculumRequirementFormErrors;
  projectTypes: ProjectTypeOption[];
  termOptions: TermOption[];
  defaults?: CurriculumRequirementFormValues;
};

export const CurriculumRequirementFormFields = ({
  errors,
  projectTypes,
  termOptions,
  defaults,
}: CurriculumRequirementFormFieldsProps) => {
  const typeOptions = projectTypes.map((type) => ({
    value: String(type.id),
    label: `${type.code} — ${type.name}`,
  }));

  const defaultTerm =
    defaults?.term_number !== undefined
      ? String(defaults.term_number)
      : (termOptions[0]?.value ?? '');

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

      <SelectField
        id="term_number"
        name="term_number"
        label="Cuatrimestre"
        required
        options={termOptions}
        placeholder="Selecciona un cuatrimestre"
        defaultValue={defaultTerm}
        error={errors.term_number}
        hint="Solo se listan los cuatrimestres de esta etapa."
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
        hint="Opcional. Aclaraciones para coordinación académica."
      />
    </div>
  );
};
