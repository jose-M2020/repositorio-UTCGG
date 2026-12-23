import { Form } from '@inertiajs/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { store as storeAssignment } from '@/actions/App/Http/Controllers/RepositoryBusinessAdvisorController';
import {
  Alert,
  AlertDescription,
  Button,
  SheetFooter,
} from '@/shared/components/ui';
import type {
  DraftAdvisor,
  PanelMode,
} from '../../../../types/businessAdvisor';
import type {
  CatalogAdvisorHit,
  CatalogCompanyHit,
  CompanyDuplicateHit,
  PersonDuplicateHit,
} from '../../../../types/api';
import {
  teamDrawerBodyClassName,
  teamDrawerFooterClassName,
} from '../../../../constants/teamDrawer';
import { AdvisorStepFields } from './AdvisorStepFields';
import { BusinessAdvisorCompanySection } from './BusinessAdvisorCompanySection';
import { PrivacyNote } from './PrivacyNote';

type BusinessAdvisorCreateFormProps = {
  repositorySlug: string;
  mode: Extract<PanelMode, 'create' | 'change'>;
  selectedAdvisor: CatalogAdvisorHit | null;
  selectedCompany: CatalogCompanyHit | null;
  companyQuery: string;
  onCompanyQueryChange: (value: string) => void;
  companyHits: CatalogCompanyHit[];
  draftAdvisor: DraftAdvisor;
  onDraftAdvisorChange: <K extends keyof DraftAdvisor>(
    key: K,
    value: DraftAdvisor[K],
  ) => void;
  draftCompanyName: string;
  onDraftCompanyNameChange: (value: string) => void;
  draftCompanyRfc: string;
  onDraftCompanyRfcChange: (value: string) => void;
  personDuplicates: PersonDuplicateHit[];
  companyDuplicateHits: CompanyDuplicateHit[];
  dismissedDuplicates: boolean;
  onDismissDuplicates: () => void;
  onReusePersonDuplicate: (hit: PersonDuplicateHit) => void;
  onSelectCompany: (company: CatalogCompanyHit) => void;
  onClearSelectedCompany: () => void;
  searchError: string | null;
  onCancel: () => void;
  onSuccess: () => void;
};

type Step = 1 | 2;

const STEP_LABELS: Record<Step, string> = { 1: 'Asesor', 2: 'Empresa' };

/** Server errors that belong to step 1 (person, affiliation, notes). */
const isAdvisorError = (key: string) =>
  key.startsWith('advisor.') ||
  key.startsWith('affiliation.') ||
  key === 'notes' ||
  key === 'existing_advisor_id';

export const BusinessAdvisorCreateForm = ({
  repositorySlug,
  mode,
  selectedAdvisor,
  draftAdvisor,
  onDraftAdvisorChange,
  personDuplicates,
  dismissedDuplicates,
  onDismissDuplicates,
  onReusePersonDuplicate,
  searchError,
  onCancel,
  onSuccess,
  ...company
}: BusinessAdvisorCreateFormProps) => {
  const [step, setStep] = useState<Step>(1);
  const [contactError, setContactError] = useState<string | null>(null);
  const advisorStepRef = useRef<HTMLDivElement>(null);
  const fixedAdvisor = mode === 'change' ? selectedAdvisor : null;
  const advisorName =
    fixedAdvisor?.full_name ??
    [
      draftAdvisor.first_name,
      draftAdvisor.last_name,
      draftAdvisor.second_last_name,
    ]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(' ');
  const advisorContact = [draftAdvisor.email, draftAdvisor.phone]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' · ');

  // Native checks on the visible step, plus the email-or-phone rule.
  const goToCompany = () => {
    const fields =
      advisorStepRef.current?.querySelectorAll<
        HTMLInputElement | HTMLTextAreaElement
      >('input, textarea') ?? [];
    const invalid = Array.from(fields).find((field) => !field.checkValidity());

    if (invalid) {
      invalid.reportValidity();
      return;
    }

    if (!draftAdvisor.email.trim() && !draftAdvisor.phone.trim()) {
      setContactError('Indica el correo o el teléfono del asesor.');
      return;
    }

    setContactError(null);
    setStep(2);
  };

  // Enter on step 1 moves forward instead of submitting the whole form.
  const handleAdvisorKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      goToCompany();
    }
  };

  return (
    <Form
      {...storeAssignment.form(repositorySlug)}
      className="flex min-h-0 flex-1 flex-col"
      options={{ preserveScroll: true }}
      onSuccess={onSuccess}
    >
      {({ errors, processing }) => {
        const advisorHasErrors = Object.keys(errors).some(isAdvisorError);

        return (
          <>
            <div className={teamDrawerBodyClassName}>
              <p className="text-xs font-medium text-muted-foreground">
                Paso {step} de 2 · {STEP_LABELS[step]}
              </p>

              {errors.business_advisor || searchError ? (
                <Alert variant="destructive">
                  <AlertDescription>
                    {errors.business_advisor ?? searchError}
                  </AlertDescription>
                </Alert>
              ) : null}

              <div
                ref={advisorStepRef}
                hidden={step !== 1}
                className="flex flex-col gap-4"
                onKeyDown={handleAdvisorKeyDown}
              >
                <AdvisorStepFields
                  fixedAdvisor={fixedAdvisor}
                  draftAdvisor={draftAdvisor}
                  onDraftAdvisorChange={onDraftAdvisorChange}
                  personDuplicates={personDuplicates}
                  dismissedDuplicates={dismissedDuplicates}
                  onDismissDuplicates={onDismissDuplicates}
                  onReusePersonDuplicate={onReusePersonDuplicate}
                  contactError={contactError}
                  errors={errors}
                />
              </div>

              <div hidden={step !== 2} className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {advisorName || 'Asesor'}
                    </p>
                    {advisorHasErrors ? (
                      <p role="alert" className="text-xs text-destructive">
                        Revisa los datos del asesor.
                      </p>
                    ) : advisorContact ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {advisorContact}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="Editar datos del asesor"
                    onClick={() => setStep(1)}
                  >
                    Editar
                  </Button>
                </div>

                <BusinessAdvisorCompanySection {...company} errors={errors} />

                <PrivacyNote />
              </div>

              <input type="hidden" name="is_primary" value="1" />
              <input type="hidden" name="send_confirmation" value="1" />
            </div>

            <SheetFooter className={teamDrawerFooterClassName}>
              {step === 1 ? (
                <>
                  <Button type="button" variant="outline" onClick={onCancel}>
                    Cancelar
                  </Button>
                  <Button type="button" onClick={goToCompany}>
                    Siguiente
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                  >
                    Atrás
                  </Button>
                  <Button type="submit" disabled={processing}>
                    {processing ? 'Guardando…' : 'Guardar'}
                  </Button>
                </>
              )}
            </SheetFooter>
          </>
        );
      }}
    </Form>
  );
};
