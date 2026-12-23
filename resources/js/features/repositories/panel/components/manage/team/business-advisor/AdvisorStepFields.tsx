import { InputField, TextareaField } from '@/shared/components/form';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
} from '@/shared/components/ui';
import type { DraftAdvisor } from '../../../../types/businessAdvisor';
import type {
  CatalogAdvisorHit,
  PersonDuplicateHit,
} from '../../../../types/api';
import { FormSection } from './FormSection';

type AdvisorStepFieldsProps = {
  fixedAdvisor: CatalogAdvisorHit | null;
  draftAdvisor: DraftAdvisor;
  onDraftAdvisorChange: <K extends keyof DraftAdvisor>(
    key: K,
    value: DraftAdvisor[K],
  ) => void;
  personDuplicates: PersonDuplicateHit[];
  dismissedDuplicates: boolean;
  onDismissDuplicates: () => void;
  onReusePersonDuplicate: (hit: PersonDuplicateHit) => void;
  contactError: string | null;
  errors: Partial<Record<string, string>>;
};

/** Step 1: everything about the person (BA-R28). */
export const AdvisorStepFields = ({
  fixedAdvisor,
  draftAdvisor,
  onDraftAdvisorChange,
  personDuplicates,
  dismissedDuplicates,
  onDismissDuplicates,
  onReusePersonDuplicate,
  contactError,
  errors,
}: AdvisorStepFieldsProps) => (
  <>
    <FormSection
      title="Persona"
      description="Quién asesora el proyecto desde la empresa."
    >
      {fixedAdvisor ? (
        <>
          <input
            type="hidden"
            name="existing_advisor_id"
            value={fixedAdvisor.id}
          />
          <p className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
            Actualizando los datos de <strong>{fixedAdvisor.full_name}</strong>.
            Los proyectos anteriores conservan sus datos.
          </p>
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <InputField
              id="advisor_first_name"
              name="advisor[first_name]"
              label="Nombre"
              required
              value={draftAdvisor.first_name}
              onChange={(event) =>
                onDraftAdvisorChange('first_name', event.target.value)
              }
              error={errors['advisor.first_name']}
            />
            <InputField
              id="advisor_last_name"
              name="advisor[last_name]"
              label="Apellido paterno"
              required
              value={draftAdvisor.last_name}
              onChange={(event) =>
                onDraftAdvisorChange('last_name', event.target.value)
              }
              error={errors['advisor.last_name']}
            />
            <InputField
              id="advisor_second_last_name"
              name="advisor[second_last_name]"
              label="Apellido materno"
              value={draftAdvisor.second_last_name}
              onChange={(event) =>
                onDraftAdvisorChange('second_last_name', event.target.value)
              }
              error={errors['advisor.second_last_name']}
            />
          </div>

          {!dismissedDuplicates && personDuplicates.length > 0 ? (
            <Alert>
              <AlertTitle>¿Es alguien de estos?</AlertTitle>
              <AlertDescription>
                Ya hay personas parecidas en el catálogo. Elige una para
                reutilizarla o continúa con el alta.
              </AlertDescription>
              <ul className="col-span-full mt-2 space-y-1">
                {personDuplicates.map((hit) => (
                  <li key={hit.id}>
                    <button
                      type="button"
                      className="w-full rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                      onClick={() => onReusePersonDuplicate(hit)}
                    >
                      <span className="font-medium">{hit.full_name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {[hit.company_name, hit.reason]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <Button
                type="button"
                variant="link"
                size="sm"
                className="col-span-full justify-self-start px-0"
                onClick={onDismissDuplicates}
              >
                No es ninguno, continuar
              </Button>
            </Alert>
          ) : null}
        </>
      )}
    </FormSection>

    <FormSection
      title="Puesto y contacto"
      description="Su puesto en la empresa y cómo localizarlo. Al menos correo o teléfono."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <InputField
          id="affiliation_job_title"
          name="affiliation[job_title]"
          label="Puesto"
          required
          defaultValue={fixedAdvisor?.job_title ?? undefined}
          error={errors['affiliation.job_title']}
        />
        <InputField
          id="affiliation_department"
          name="affiliation[department]"
          label="Área o departamento"
          error={errors['affiliation.department']}
        />
        <InputField
          id="affiliation_email"
          name="affiliation[email]"
          label="Correo"
          type="email"
          value={draftAdvisor.email}
          onChange={(event) =>
            onDraftAdvisorChange('email', event.target.value)
          }
          error={contactError ?? errors['affiliation.email']}
        />
        <InputField
          id="affiliation_phone"
          name="affiliation[phone]"
          label="Teléfono"
          value={draftAdvisor.phone}
          onChange={(event) =>
            onDraftAdvisorChange('phone', event.target.value)
          }
          error={errors['affiliation.phone']}
        />
        <TextareaField
          id="business_advisor_notes"
          name="notes"
          label="Notas sobre el asesor (opcional)"
          hint="Por ejemplo, horario o forma de contacto preferida."
          rows={2}
          fieldClassName="sm:col-span-2"
          error={errors.notes}
        />
      </div>
    </FormSection>
  </>
);
