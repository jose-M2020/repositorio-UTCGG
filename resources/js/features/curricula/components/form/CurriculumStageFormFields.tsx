import { InputField, SelectField } from '@/shared/components/form';
import type {
  CurriculumStageFormErrors,
  CurriculumStageFormValues,
  EducationLevelOption,
} from '../../types';

type CurriculumStageFormFieldsProps = {
  errors: CurriculumStageFormErrors;
  educationLevels: EducationLevelOption[];
  defaults?: CurriculumStageFormValues;
  lockDuration?: boolean;
};

export const CurriculumStageFormFields = ({
  errors,
  educationLevels,
  defaults,
  lockDuration = false,
}: CurriculumStageFormFieldsProps) => {
  const levelOptions = educationLevels.map((level) => ({
    value: String(level.id),
    label: `${level.code} — ${level.name}`,
  }));

  return (
    <div className="space-y-4">
      <SelectField
        id="education_level_id"
        name="education_level_id"
        label="Nivel educativo"
        required
        options={levelOptions}
        placeholder="Selecciona un nivel"
        defaultValue={defaults?.education_level_id}
        error={errors.education_level_id}
      />

      <InputField
        id="total_terms"
        name="total_terms"
        label="Cuatrimestres en esta etapa"
        type="number"
        min={1}
        max={20}
        required
        defaultValue={defaults?.total_terms ?? 6}
        error={errors.total_terms}
        disabled={lockDuration}
        hint={
          lockDuration
            ? 'No se puede cambiar la duración: el plan tiene alumnos asignados.'
            : 'Los cuatrimestres se numeran de forma continua en el plan. Si hay requisitos en los cuatrimestres que se eliminarían, hay que moverlos o borrarlos antes.'
        }
      />

      <InputField
        id="degree_title"
        name="degree_title"
        label="Título al egreso"
        defaultValue={defaults?.degree_title ?? ''}
        error={errors.degree_title}
        hint="Opcional. Ejemplo: TSU en Tecnologías de la Información."
      />
    </div>
  );
};
