import { CheckboxField, DatePickerField, InputField } from '@/shared/components/form';
import type { CurriculumFormErrors, CurriculumFormValues } from '../../types';

type CurriculumFormFieldsProps = {
  errors: CurriculumFormErrors;
  defaults?: CurriculumFormValues;
  isEdit?: boolean;
};

export const CurriculumFormFields = ({
  errors,
  defaults,
  isEdit = false,
}: CurriculumFormFieldsProps) => {
  return (
    <div className="space-y-4">
      <InputField
        id="name"
        name="name"
        label="Nombre del plan"
        required
        maxLength={60}
        defaultValue={defaults?.name}
        error={errors.name}
      />

      <DatePickerField
        id="applies_from"
        name="applies_from"
        label="Vigente desde"
        defaultValue={defaults?.applies_from ?? ''}
        error={errors.applies_from}
        placeholder="Selecciona una fecha"
        hint={
          isEdit
            ? undefined
            : 'Opcional. Fecha a partir de la cual aplica este plan.'
        }
      />

      <CheckboxField
        id="is_active"
        name="is_active"
        label="Plan activo"
        description="Los planes activos pueden asignarse a nuevos alumnos."
        defaultChecked={defaults?.is_active ?? true}
        error={errors.is_active}
      />
    </div>
  );
};
