import { Form } from '@inertiajs/react';
import {
  destroy as destroyCareer,
  store as storeCareer,
} from '@/actions/App/Http/Controllers/RepositoryCareerController';
import { SelectField } from '@/shared/components/form';
import {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Carreras adicionales</CardTitle>
        <CardDescription>
          Permite colaboradores de otras carreras en proyectos
          interdisciplinarios.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {careers.length === 0 ? (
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
                    description="Los colaboradores de esa carrera dejan de ser válidos para este repositorio."
                    confirmLabel="Quitar"
                    triggerLabel="Quitar"
                    triggerVariant="ghost"
                  />
                </li>
              );
            })}
          </ul>
        )}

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
      </CardContent>
    </Card>
  );
};
