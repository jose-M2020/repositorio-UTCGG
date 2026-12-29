import { useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { Form, Link } from '@inertiajs/react';
import {
  mine,
  store,
} from '@/actions/App/Http/Controllers/RepositoryController';
import {
  Alert,
  AlertDescription,
  Button,
  Spinner,
} from '@/shared/components/ui';
import { REPOSITORY_CREATE_STEPS } from '../../constants/repositoryCreateSteps';
import { useRepositoryCreateWizard } from '../../hooks/useRepositoryCreateWizard';
import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateOptions,
} from '../../types/api';
import { OwnProjectBand } from './OwnProjectBand';
import { RepositoryCreateStepInformation } from './RepositoryCreateStepInformation';
import { RepositoryCreateStepNav } from './RepositoryCreateStepNav';
import { RepositoryCreateStepOwnProject } from './RepositoryCreateStepOwnProject';
import { RepositoryCreateStepProject } from './RepositoryCreateStepProject';
import { RepositoryCreateStepTeam } from './RepositoryCreateStepTeam';

type RepositoryCreateFormProps = {
  options: RepositoryCreateOptions;
};

/** Enter confirms a keyword or a search; it never submits half a project. */
const keepEnterFromSubmitting = (event: KeyboardEvent<HTMLElement>) => {
  if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
    event.preventDefault();
  }
};

const focusFirstInvalid = (container: HTMLElement | null) => {
  const invalid = container?.querySelector<HTMLElement>(
    'section:not([hidden]) [aria-invalid="true"]',
  );
  // Groups (cards, chips) mark the wrapper, which can't take the focus.
  const target = invalid?.matches('input, textarea, button')
    ? invalid
    : invalid?.querySelector<HTMLElement>('[role="radio"], input, button');

  target?.focus();
};

export const RepositoryCreateForm = ({
  options,
}: RepositoryCreateFormProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const wizard = useRepositoryCreateWizard(options);
  const { steps, stepIndex, step, ownProject } = wizard;
  const hasProjectStep = steps.some(
    ({ id }) => id === REPOSITORY_CREATE_STEPS.PROJECT,
  );

  // Waits until the step with the error is on screen.
  const showInvalid = () =>
    requestAnimationFrame(() => focusFirstInvalid(panelRef.current));

  const goTo = (target: number) => {
    if (!wizard.goTo(target)) {
      showInvalid();
    }
  };

  const handleSubmitClick = (event: MouseEvent<HTMLElement>) => {
    if (!wizard.validateAll()) {
      event.preventDefault();
      showInvalid();
    }
  };

  return (
    <Form
      {...store.form()}
      noValidate
      onError={wizard.showServerErrors}
      className="overflow-clip rounded-xl border border-border bg-card shadow-sm"
    >
      {({ errors: serverErrors, processing, clearErrors }) => {
        // A server error is about what was sent: any change makes it stale.
        const clearingErrors =
          <T,>(change: (value: T) => void) =>
          (value: T) => {
            clearErrors();
            change(value);
          };
        const errors = { ...serverErrors, ...wizard.stepErrors };
        // Academic users can't fix these in a field: shown next to the buttons.
        const projectError =
          errors.project ??
          (ownProject
            ? (errors.project_period_id ?? errors.project_type)
            : undefined);

        return (
          <>
            {ownProject ? (
              <>
                {hasProjectStep ? null : (
                  <OwnProjectBand project={ownProject} />
                )}
                <input
                  type="hidden"
                  name="project_type"
                  value={ownProject.project_type}
                />
                <input
                  type="hidden"
                  name="project_period_id"
                  value={ownProject.project_period_id}
                />
              </>
            ) : null}

            <div className="grid md:grid-cols-[15rem_minmax(0,1fr)]">
              <RepositoryCreateStepNav
                steps={steps}
                currentIndex={stepIndex}
                furthestIndex={wizard.furthestIndex}
                onStepSelect={goTo}
              />

              <div className="flex min-w-0 flex-col">
                <div
                  ref={panelRef}
                  className="w-full max-w-3xl flex-1 p-6"
                  onKeyDown={keepEnterFromSubmitting}
                >
                  <RepositoryCreateStepInformation
                    errors={errors}
                    isActive={step.id === REPOSITORY_CREATE_STEPS.INFORMATION}
                    information={wizard.information}
                    onInformationChange={clearingErrors(
                      wizard.changeInformation,
                    )}
                  />
                  {options.mode === REPOSITORY_CREATE_MODES.STAFF ? (
                    <RepositoryCreateStepProject
                      errors={errors}
                      isActive={step.id === REPOSITORY_CREATE_STEPS.PROJECT}
                      options={options}
                      project={wizard.staffProject}
                      onProjectChange={clearingErrors(wizard.changeStaffProject)}
                    />
                  ) : hasProjectStep && ownProject ? (
                    <RepositoryCreateStepOwnProject
                      isActive={step.id === REPOSITORY_CREATE_STEPS.PROJECT}
                      projects={options.projects}
                      selected={ownProject}
                      onSelect={clearingErrors(wizard.selectOwnProject)}
                    />
                  ) : null}
                  <RepositoryCreateStepTeam
                    errors={errors}
                    isActive={step.id === REPOSITORY_CREATE_STEPS.TEAM}
                    isLeadNeeded={wizard.isLeadNeeded}
                    lead={wizard.lead}
                    onLeadChange={clearingErrors(wizard.changeLead)}
                    filters={wizard.memberFilters}
                    memberIds={wizard.memberIds}
                    onMemberIdsChange={clearingErrors(wizard.setMemberIds)}
                  />
                </div>

                {projectError ? (
                  <div className="px-6 pb-4">
                    <Alert variant="destructive">
                      <AlertDescription>{projectError}</AlertDescription>
                    </Alert>
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4">
                  {stepIndex === 0 ? (
                    <Button
                      variant="outline"
                      size="lg"
                      nativeButton={false}
                      render={<Link href={mine.url()} />}
                    >
                      Cancelar
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => goTo(stepIndex - 1)}
                    >
                      Anterior
                    </Button>
                  )}

                  {/* Keys keep the "Siguiente" click from submitting the form. */}
                  {wizard.isLastStep ? (
                    <Button
                      key="submit"
                      type="submit"
                      size="lg"
                      disabled={processing}
                      onClick={handleSubmitClick}
                    >
                      {processing ? <Spinner aria-hidden="true" /> : null}
                      {processing ? 'Creando…' : 'Crear proyecto'}
                    </Button>
                  ) : (
                    <Button
                      key="next"
                      type="button"
                      size="lg"
                      onClick={() => goTo(stepIndex + 1)}
                    >
                      Siguiente
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </>
        );
      }}
    </Form>
  );
};
