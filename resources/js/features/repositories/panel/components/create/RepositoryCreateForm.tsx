import { Form, Link } from '@inertiajs/react';
import { useState, type MouseEvent } from 'react';
import {
  index,
  store,
} from '@/actions/App/Http/Controllers/RepositoryController';
import { Alert, AlertDescription, Button } from '@/shared/components/ui';
import type { RepositoryFormErrors } from '../../../shared/types';
import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateOptions,
} from '../../types/api';
import {
  REPOSITORY_CREATE_STEPS,
  createStepsFor,
  stepWithErrors,
} from '../../constants/repositoryCreateSteps';
import { EMPTY_STAFF_PROJECT } from '../../constants/staffProject';
import {
  hasOpenTeam,
  needsLead,
  staffProjectErrors,
} from '../../utils/staffProject';
import { RepositoryCreateStepInformation } from './RepositoryCreateStepInformation';
import { RepositoryCreateStepMembers } from './RepositoryCreateStepMembers';
import { RepositoryCreateStepNav } from './RepositoryCreateStepNav';
import { RepositoryCreateStepProject } from './RepositoryCreateStepProject';
import { OwnProjectBand } from './OwnProjectBand';

type RepositoryCreateFormProps = {
  options: RepositoryCreateOptions;
};

const REQUIRED_INFORMATION: Record<string, string> = {
  title: 'Escribe el nombre del repositorio.',
  description: 'Escribe la descripción.',
  keywords: 'Agrega al menos una palabra clave.',
};

const informationErrors = (form: HTMLFormElement): RepositoryFormErrors => {
  const data = new FormData(form);

  return Object.fromEntries(
    Object.entries(REQUIRED_INFORMATION).filter(([field]) => {
      const value = data.get(field);

      return typeof value !== 'string' || value.trim() === '';
    }),
  );
};

export const RepositoryCreateForm = ({
  options,
}: RepositoryCreateFormProps) => {
  const steps = createStepsFor(options.mode);
  const [stepIndex, setStepIndex] = useState(0);
  const [stepErrors, setStepErrors] = useState<RepositoryFormErrors>({});
  const [projectKey, setProjectKey] = useState<string | null>(null);
  const [staffProject, setStaffProject] = useState(EMPTY_STAFF_PROJECT);

  const step = steps[stepIndex] ?? steps[0];
  const isLastStep = stepIndex === steps.length - 1;
  const ownProject =
    options.mode === REPOSITORY_CREATE_MODES.ACADEMIC
      ? (options.projects.find((project) => project.key === projectKey) ??
        options.projects[0])
      : null;

  const staffCareer =
    options.mode === REPOSITORY_CREATE_MODES.STAFF &&
    needsLead(staffProject, options)
      ? staffProject.lead?.career
      : staffProject.career;
  const memberFilters = ownProject
    ? {
        periodId: ownProject.project_period_id,
        career: ownProject.career,
        openTeam: ownProject.has_open_team,
      }
    : {
        periodId: Number(staffProject.periodId) || null,
        career: staffCareer,
        openTeam:
          options.mode === REPOSITORY_CREATE_MODES.STAFF &&
          hasOpenTeam(staffProject, options),
        leadId: staffProject.lead?.id,
      };

  const handleNext = (event: MouseEvent<HTMLButtonElement>) => {
    const form = event.currentTarget.form;
    let nextErrors: RepositoryFormErrors = {};

    if (
      step.id === REPOSITORY_CREATE_STEPS.PROJECT &&
      options.mode === REPOSITORY_CREATE_MODES.STAFF
    ) {
      nextErrors = staffProjectErrors(staffProject, options);
    } else if (step.id === REPOSITORY_CREATE_STEPS.INFORMATION && form) {
      nextErrors = informationErrors(form);
    }

    setStepErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setStepIndex(stepIndex + 1);
    }
  };

  const goBackTo = (target: number) => {
    setStepErrors({});
    setStepIndex(target);
  };

  const handleServerErrors = (errors: RepositoryFormErrors) => {
    const target = stepWithErrors(steps, errors);

    if (target) {
      setStepIndex(steps.indexOf(target));
    }
  };

  return (
    <Form
      {...store.form()}
      noValidate
      onError={handleServerErrors}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
    >
      {({ errors: serverErrors, processing }) => {
        const errors = { ...serverErrors, ...stepErrors };
        // Academic users have no Project step, so its errors go above the form.
        const projectError =
          errors.project ??
          (ownProject
            ? (errors.project_period_id ?? errors.project_type)
            : undefined);

        return (
          <>
            {ownProject && options.mode === REPOSITORY_CREATE_MODES.ACADEMIC ? (
              <OwnProjectBand
                projects={options.projects}
                selected={ownProject}
                onSelect={setProjectKey}
              />
            ) : null}

            {projectError ? (
              <div className="border-b border-border px-6 py-4">
                <Alert variant="destructive">
                  <AlertDescription>{projectError}</AlertDescription>
                </Alert>
              </div>
            ) : null}

            <div className="grid md:grid-cols-[14rem_1fr]">
              <RepositoryCreateStepNav
                steps={steps}
                currentIndex={stepIndex}
                onStepSelect={goBackTo}
              />

              <div className="flex min-w-0 flex-col">
                <div className="flex-1 space-y-6 p-6">
                  <RepositoryCreateStepInformation
                    errors={errors}
                    isActive={step.id === REPOSITORY_CREATE_STEPS.INFORMATION}
                  />
                  {options.mode === REPOSITORY_CREATE_MODES.STAFF ? (
                    <RepositoryCreateStepProject
                      errors={errors}
                      isActive={step.id === REPOSITORY_CREATE_STEPS.PROJECT}
                      options={options}
                      project={staffProject}
                      onProjectChange={setStaffProject}
                    />
                  ) : null}
                  <RepositoryCreateStepMembers
                    key={JSON.stringify(memberFilters)}
                    errors={errors}
                    isActive={step.id === REPOSITORY_CREATE_STEPS.COLLABORATORS}
                    filters={memberFilters}
                    lead={staffProject.lead}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/20 px-6 py-4">
                  {stepIndex === 0 ? (
                    <Link href={index.url()}>
                      <Button type="button" variant="outline">
                        Cancelar
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => goBackTo(stepIndex - 1)}
                    >
                      Anterior
                    </Button>
                  )}

                  {/* Keys keep the "Siguiente" click from submitting the form. */}
                  {isLastStep ? (
                    <Button key="submit" type="submit" disabled={processing}>
                      {processing ? 'Guardando...' : 'Crear proyecto'}
                    </Button>
                  ) : (
                    <Button key="next" type="button" onClick={handleNext}>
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
