import {
  CheckboxField,
  FormField,
  InputField,
  TextareaField,
  fieldDescribedBy,
} from '@/shared/components/form';
import { Alert, AlertDescription, Input } from '@/shared/components/ui';
import type { ProjectTypeFormErrors, ProjectTypeFormValues } from '../../types';

type ProjectTypeFormFieldsProps = {
  errors: ProjectTypeFormErrors;
  defaults?: ProjectTypeFormValues;
  isEdit?: boolean;
  /** Projects that already use the type; changing its rules affects them. */
  repositoriesCount?: number;
};

export const ProjectTypeFormFields = ({
  errors,
  defaults,
  isEdit = false,
  repositoriesCount = 0,
}: ProjectTypeFormFieldsProps) => {
  const codeHint = isEdit
    ? 'El codigo no se puede cambiar despues de crear el tipo.'
    : undefined;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="code" label="Codigo" error={errors.code} hint={codeHint}>
          {isEdit ? (
            <Input
              id="code"
              readOnly
              value={defaults?.code ?? ''}
              className="bg-muted"
              aria-describedby={fieldDescribedBy('code', {
                error: errors.code,
                hint: codeHint,
              })}
            />
          ) : (
            <Input
              id="code"
              name="code"
              required
              defaultValue={defaults?.code}
              aria-invalid={Boolean(errors.code) || undefined}
              aria-describedby={fieldDescribedBy('code', {
                error: errors.code,
              })}
            />
          )}
        </FormField>

        <InputField
          id="name"
          name="name"
          label="Nombre"
          required
          defaultValue={defaults?.name}
          error={errors.name}
        />

        <TextareaField
          id="description"
          name="description"
          label="Descripcion"
          rows={3}
          defaultValue={defaults?.description}
          error={errors.description}
          fieldClassName="sm:col-span-2"
        />

        <InputField
          id="sort_order"
          name="sort_order"
          label="Orden"
          type="number"
          min={0}
          required
          defaultValue={defaults?.sort_order ?? 0}
          error={errors.sort_order}
        />
      </div>

      {repositoriesCount > 0 ? (
        <Alert>
          <AlertDescription>
            {repositoriesCount === 1
              ? 'Ya hay 1 proyecto de este tipo.'
              : `Ya hay ${repositoriesCount} proyectos de este tipo.`}{' '}
            Si cambias estas opciones, las nuevas reglas se aplican de inmediato
            también a ellos. Nadie sale de los equipos actuales.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckboxField
          id="is_team_project"
          name="is_team_project"
          label="Proyecto en equipo"
          description="Para calcular los asesores que hacen falta en un periodo, cuenta proyectos en lugar de alumnos."
          defaultChecked={defaults?.is_team_project}
          error={errors.is_team_project}
        />
        <CheckboxField
          id="requires_term"
          name="requires_term"
          label="Se rige por el plan"
          description="Inscribir a un alumno fuera de su plan de estudios exige un motivo. Si se desactiva, la inscripción es libre."
          defaultChecked={defaults?.requires_term}
          error={errors.requires_term}
        />
        <CheckboxField
          id="requires_internship_flow"
          name="requires_internship_flow"
          label="Flujo de estadía"
          description="Activa el flujo de estadía o practicas profesionales."
          defaultChecked={defaults?.requires_internship_flow}
          error={errors.requires_internship_flow}
        />
        <CheckboxField
          id="requires_business_advisor"
          name="requires_business_advisor"
          label="Asesor empresarial"
          description="Exige asignar un asesor empresarial al proyecto."
          defaultChecked={defaults?.requires_business_advisor}
          error={errors.requires_business_advisor}
        />
        <CheckboxField
          id="requires_academic_advisor"
          name="requires_academic_advisor"
          label="Asesor académico y periodo"
          description="Exige un asesor académico y un periodo con alumnos inscritos. Si se desactiva, el proyecto no usa periodo y los alumnos no pueden crearlo: lo registra un docente o director."
          defaultChecked={defaults?.requires_academic_advisor}
          error={errors.requires_academic_advisor}
        />
        <CheckboxField
          id="has_open_team"
          name="has_open_team"
          label="Equipo abierto"
          description="Acepta alumnos activos de cualquier carrera y cuatrimestre; si usa periodo, deben estar inscritos en él. Solo el alumno titular o el responsable cambian el equipo."
          defaultChecked={defaults?.has_open_team}
          error={errors.has_open_team}
        />
      </div>
    </div>
  );
};
