import { Form, usePage } from '@inertiajs/react';
import {
  destroy as destroyCareer,
  store as storeCareer,
} from '@/actions/App/Http/Controllers/RepositoryCareerController';
import { SelectField } from '@/shared/components/form';
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import type {
  Repository,
  RepositoryCareerOption,
} from '../../../../shared/types';
import { ConfirmSubmitButton } from '../ConfirmSubmitButton';
import { presentText } from '../format';

type ExtraCareersCardProps = {
  repository: Repository;
  careerOptions: RepositoryCareerOption[];
};

export const ExtraCareersCard = ({
  repository,
  careerOptions,
}: ExtraCareersCardProps) => {
  const careers = repository.additional_careers ?? [];
  const removeError = usePage().props.errors.remove_career;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Carreras adicionales</CardTitle>
        <CardDescription>
          {repository.has_open_team
            ? 'No hacen falta en este tipo de proyecto: el equipo ya acepta alumnos de cualquier carrera.'
            : 'Permite colaboradores de otras carreras en proyectos interdisciplinarios.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {removeError && (
          <Alert variant="destructive">
            <AlertDescription>{removeError}</AlertDescription>
          </Alert>
        )}

        {careers.length === 0 && !repository.has_open_team ? (
          <p className="text-sm text-muted-foreground">
            Sin carreras adicionales.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {careers.map((career) => {
              const label =
                presentText(career.name) ??
                presentText(career.code) ??
                'Carrera';

              return (
                <li key={career.id} className="inline-flex items-center gap-1">
                  <Badge variant="secondary" className="max-w-full">
                    <span className="truncate">{label}</span>
                  </Badge>
                  <ConfirmSubmitButton
                    form={destroyCareer.form([repository.slug, career.id])}
                    title={`¿Quitar ${label}?`}
                    description="Solo se puede quitar si ningún alumno del equipo es de esa carrera."
                    confirmLabel="Quitar"
                    triggerLabel="Quitar"
                    triggerVariant="ghost"
                  />
                </li>
              );
            })}
          </ul>
        )}

        {repository.has_open_team ? null : (
          <Form
            {...storeCareer.form(repository.slug)}
            className="flex flex-wrap items-end gap-3"
          >
            {({ errors, processing }) => (
              <>
                <SelectField
                  id="career_id"
                  name="career_id"
                  label="Carrera"
                  required
                  error={errors.career_id}
                  placeholder="Selecciona"
                  options={careerOptions.map((career) => ({
                    value: String(career.id),
                    label: career.name,
                  }))}
                  triggerClassName="min-w-56"
                />
                <Button
                  type="submit"
                  className="min-h-11"
                  disabled={processing || careerOptions.length === 0}
                >
                  Agregar carrera
                </Button>
              </>
            )}
          </Form>
        )}
      </CardContent>
    </Card>
  );
};
