import { useState } from 'react';
import { STEP_FIELDS, createStepsFor } from '../constants/repositoryCreateSteps';
import type { RepositoryCreateOptions } from '../types/api';
import type {
  RepositoryCreateData,
  RepositoryCreateFormApi,
} from '../types/repositoryCreateForm';

/** Current step of the create page and when it can change. */
export const useRepositoryCreateWizard = (
  options: RepositoryCreateOptions,
  form: RepositoryCreateFormApi,
) => {
  const steps = createStepsFor(options);
  const [stepIndex, setStepIndex] = useState(0);
  const [furthestIndex, setFurthestIndex] = useState(0);

  /** Opens the first step that has one of the fields. */
  const openStepWith = (fields: string[]) => {
    // `member_ids.0` belongs to `member_ids`.
    const names = fields.map((field) => field.split('.')[0]);
    const index = steps.findIndex(({ id }) =>
      STEP_FIELDS[id].some((field) => names.includes(field)),
    );

    if (index >= 0) {
      setStepIndex(index);
    }
  };

  /** Going forward validates the steps in between; going back doesn't. */
  const goTo = (target: number, onInvalid: (fields: string[]) => void) => {
    if (target <= stepIndex) {
      setStepIndex(target);

      return;
    }

    form.validate({
      only: steps
        .slice(stepIndex, target)
        .flatMap(({ id }) => STEP_FIELDS[id]) as Array<
        keyof RepositoryCreateData
      >,
      onSuccess: () => {
        setStepIndex(target);
        setFurthestIndex(Math.max(furthestIndex, target));
      },
      onValidationError: () =>
        onInvalid(Object.keys(form.validator().errors())),
    });
  };

  return {
    steps,
    stepIndex,
    furthestIndex,
    step: steps[stepIndex],
    isLastStep: stepIndex === steps.length - 1,
    goTo,
    openStepWith,
  };
};
