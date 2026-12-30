import { useEffect, useRef, type KeyboardEvent, type SyntheticEvent } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { mine, store } from '@/actions/App/Http/Controllers/RepositoryController';
import {
  Alert,
  AlertDescription,
  Button,
  Spinner,
} from '@/shared/components/ui';
import type { RepositoryFormErrors } from '../../../shared/types';
import { REPOSITORY_CREATE_STEPS } from '../../constants/repositoryCreateSteps';
import { useRepositoryCreateWizard } from '../../hooks/useRepositoryCreateWizard';
import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateOptions,
} from '../../types/api';
import type { RepositoryCreateData } from '../../types/repositoryCreateForm';
import {
  initialCreateData,
  toCreatePayload,
} from '../../utils/repositoryCreateData';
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

/** An academic user has no fields for the project, so its errors go apart. */
const ownProjectError = (errors: RepositoryFormErrors) =>
  errors.project ?? errors.project_period_id ?? errors.project_type;

export const RepositoryCreateForm = ({
  options,
}: RepositoryCreateFormProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const form = useForm<RepositoryCreateData>(
    initialCreateData(options),
  ).withPrecognition(store());
  const wizard = useRepositoryCreateWizard(options, form);
  const { steps, stepIndex, step } = wizard;
  const projectError =
    options.mode === REPOSITORY_CREATE_MODES.ACADEMIC
      ? ownProjectError(form.errors as RepositoryFormErrors)
      : undefined;
  const hasProjectStep = steps.some(
    ({ id }) => id === REPOSITORY_CREATE_STEPS.PROJECT,
  );

  form.transform((data) => toCreatePayload(data, options));

  // Waits until the step with the error is on screen.
  const showInvalid = (fields: string[]) => {
    wizard.openStepWith(fields);
    requestAnimationFrame(() => focusFirstInvalid(panelRef.current));
  };

  const goTo = (target: number) => wizard.goTo(target, showInvalid);

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.submit({ onError: (errors) => showInvalid(Object.keys(errors)) });
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="overflow-clip rounded-xl border border-border bg-card shadow-sm"
    >
      {options.mode === REPOSITORY_CREATE_MODES.ACADEMIC && !hasProjectStep ? (
        <OwnProjectBand project={options.projects[0]} />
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
              form={form}
              isActive={step.id === REPOSITORY_CREATE_STEPS.INFORMATION}
            />
            {options.mode === REPOSITORY_CREATE_MODES.STAFF ? (
              <RepositoryCreateStepProject
                form={form}
                isActive={step.id === REPOSITORY_CREATE_STEPS.PROJECT}
                options={options}
              />
            ) : hasProjectStep ? (
              <RepositoryCreateStepOwnProject
                form={form}
                isActive={step.id === REPOSITORY_CREATE_STEPS.PROJECT}
                projects={options.projects}
              />
            ) : null}
            <RepositoryCreateStepTeam
              form={form}
              isActive={step.id === REPOSITORY_CREATE_STEPS.TEAM}
              options={options}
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
              <Button key="submit" type="submit" size="lg" disabled={form.processing}>
                {form.processing ? <Spinner aria-hidden="true" /> : null}
                {form.processing ? 'Creando…' : 'Crear proyecto'}
              </Button>
            ) : (
              <Button
                key="next"
                type="button"
                size="lg"
                onClick={() => goTo(stepIndex + 1)}
              >
                {form.validating ? <Spinner aria-hidden="true" /> : null}
                Siguiente
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};
