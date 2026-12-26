import { useForm } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { update } from '@/actions/App/Http/Controllers/RepositoryController';
import { InputField, SelectField } from '@/shared/components/form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui';
import type { Repository, RepositoryLookups } from '../../../../shared/types';
import { SettingsFormBody, SettingsSection } from './SettingsSection';

type AcademicSectionProps = {
  repository: Repository;
  lookups: RepositoryLookups;
};

type AcademicValues = {
  project_type: string;
  academic_degree: string;
  career: string;
  generation: string;
  project_period_id: string;
};

const cleanCode = (value: string | null | undefined) =>
  value && value !== '—' ? value : '';

const valuesFrom = (repository: Repository): AcademicValues => ({
  project_type: cleanCode(repository.project_type),
  academic_degree: cleanCode(repository.academic_degree),
  career: cleanCode(repository.career),
  generation: repository.generation ?? '',
  project_period_id: repository.project_period_id
    ? String(repository.project_period_id)
    : '',
});

const mapOptions = (options: Record<string, string>, withCode = false) =>
  Object.entries(options).map(([code, label]) => ({
    value: code,
    label: withCode ? `${code} — ${label}` : label,
  }));

export const AcademicSection = ({
  repository,
  lookups,
}: AcademicSectionProps) => {
  const form = useForm<AcademicValues & { return_tab: string }>({
    ...valuesFrom(repository),
    return_tab: 'settings',
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const original = valuesFrom(repository);
  const periodLocked = Boolean(repository.active_advisor) && repository.project_period_id != null;
  const typeMeta = lookups.project_types_meta?.find((meta) => meta.code === form.data.project_type);
  const requiresPeriod = Boolean(typeMeta?.requires_academic_advisor);

  useEffect(() => {
    form.setDefaults({ ...valuesFrom(repository), return_tab: 'settings' });
  }, [
    repository.project_type,
    repository.academic_degree,
    repository.career,
    repository.generation,
    repository.project_period_id,
  ]);

  // REP-R21: an additional career can't become the main one.
  const additionalCodes = new Set((repository.additional_careers ?? []).map((career) => career.code));
  const careerOptions = mapOptions(lookups.careers, true).filter(
    (option) => !additionalCodes.has(option.value),
  );

  const periodOptions = (lookups.open_periods ?? [])
    .filter((period) => period.project_type_code === form.data.project_type)
    .map((period) => ({ value: String(period.id), label: period.name }));

  // The current period may already be closed: keep it selectable so the value shows.
  if (
    repository.project_period &&
    form.data.project_type === original.project_type &&
    !periodOptions.some(
      (option) => option.value === String(repository.project_period?.id),
    )
  ) {
    periodOptions.unshift({
      value: String(repository.project_period.id),
      label: `${repository.project_period.name} (actual)`,
    });
  }

  const consequences: string[] = [];

  if (form.data.project_type !== original.project_type) {
    consequences.push(
      'Cambiar el tipo de proyecto puede volver obligatorio (o dejar de requerir) el asesor académico y cambia los periodos disponibles. Si algún alumno no cumple las reglas del nuevo tipo, no se guardará.',
    );
  }

  if (form.data.career !== original.career) {
    consequences.push(
      'Cambiar la carrera principal afecta qué alumnos pueden colaborar. Si algún integrante queda fuera de las carreras permitidas, no se guardará.',
    );
  }

  const send = () => {
    form.transform((data) => ({
      ...data,
      project_period_id: requiresPeriod ? data.project_period_id || null : null,
    }));
    form.submit(update(repository.slug), {
      preserveScroll: true,
      onFinish: () => setConfirmOpen(false),
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (consequences.length > 0) {
      setConfirmOpen(true);
      return;
    }

    send();
  };

  return (
    <SettingsSection
      id="academic"
      title="Ficha académica"
      description="Clasificación institucional del proyecto. Algunos cambios tienen efecto en asesores y periodos."
    >
      <SettingsFormBody
        onSubmit={handleSubmit}
        isDirty={form.isDirty}
        processing={form.processing}
        recentlySuccessful={form.recentlySuccessful}
        errors={form.errors}
        fields={[
          'project_type',
          'academic_degree',
          'career',
          'generation',
          'project_period_id',
        ]}
        onDiscard={() => {
          form.reset();
          form.clearErrors();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            id="settings-project-type"
            label="Tipo de proyecto"
            required
            value={form.data.project_type}
            onValueChange={(value) => {
              form.setData((data) => ({
                ...data,
                project_type: value ?? '',
                project_period_id:
                  (value ?? '') === original.project_type
                    ? original.project_period_id
                    : '',
              }));
            }}
            error={form.errors.project_type}
            placeholder="Selecciona"
            options={mapOptions(lookups.project_types)}
            disabled={periodLocked}
            hint={
              periodLocked
                ? 'Bloqueado mientras haya un asesor académico activo.'
                : undefined
            }
          />
          <SelectField
            id="settings-academic-degree"
            label="Nivel"
            required={requiresPeriod}
            value={form.data.academic_degree}
            onValueChange={(value) =>
              form.setData('academic_degree', value ?? '')
            }
            error={form.errors.academic_degree}
            placeholder="Selecciona"
            options={mapOptions(lookups.education_levels)}
          />
          <SelectField
            id="settings-career"
            label="Carrera principal"
            required
            value={form.data.career}
            onValueChange={(value) => form.setData('career', value ?? '')}
            error={form.errors.career}
            placeholder="Selecciona"
            options={careerOptions}
            hint={
              additionalCodes.size > 0
                ? 'Las carreras adicionales no aparecen aquí.'
                : undefined
            }
          />
          <InputField
            id="settings-generation"
            label="Generación"
            required={requiresPeriod}
            maxLength={255}
            value={form.data.generation}
            onChange={(event) => form.setData('generation', event.target.value)}
            error={form.errors.generation}
          />
        </div>

        {requiresPeriod ? (
          <div className="space-y-2">
            <SelectField
              id="settings-project-period"
              label="Periodo de proyecto"
              required
              value={form.data.project_period_id}
              onValueChange={(value) =>
                form.setData('project_period_id', value ?? '')
              }
              error={form.errors.project_period_id}
              placeholder={
                periodOptions.length > 0
                  ? 'Selecciona un periodo abierto'
                  : 'No hay periodos abiertos para este tipo'
              }
              options={periodOptions}
              disabled={periodLocked}
            />
            {periodLocked ? (
              <p className="flex items-start gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                <LockKeyhole
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                El periodo no puede cambiarse mientras haya un asesor académico
                activo. Libéralo desde la pestaña Equipo si necesitas moverlo.
              </p>
            ) : null}
          </div>
        ) : null}
      </SettingsFormBody>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Guardar cambios en la ficha académica?
            </AlertDialogTitle>
            <AlertDialogDescription render={<div />}>
              <ul className="list-disc space-y-1 pl-4 text-left">
                {consequences.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              type="button"
              disabled={form.processing}
              onClick={send}
            >
              Guardar cambios
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  );
};
