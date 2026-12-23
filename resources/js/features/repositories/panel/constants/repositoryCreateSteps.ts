import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateMode,
} from '../types/api';

export const REPOSITORY_CREATE_STEPS = {
  INFORMATION: 'information',
  PROJECT: 'project',
  COLLABORATORS: 'collaborators',
} as const;

export type RepositoryCreateStepId =
  (typeof REPOSITORY_CREATE_STEPS)[keyof typeof REPOSITORY_CREATE_STEPS];

export type RepositoryCreateStep = {
  id: RepositoryCreateStepId;
  label: string;
};

const CREATE_STEPS: RepositoryCreateStep[] = [
  { id: REPOSITORY_CREATE_STEPS.INFORMATION, label: 'Información' },
  { id: REPOSITORY_CREATE_STEPS.PROJECT, label: 'Proyecto' },
  { id: REPOSITORY_CREATE_STEPS.COLLABORATORS, label: 'Colaboradores' },
];

/** Academic users don't fill in project data, so only staff get the Project step. */
export const createStepsFor = (
  mode: RepositoryCreateMode,
): RepositoryCreateStep[] =>
  mode === REPOSITORY_CREATE_MODES.STAFF
    ? CREATE_STEPS
    : CREATE_STEPS.filter(
        (step) => step.id !== REPOSITORY_CREATE_STEPS.PROJECT,
      );

const STEP_FIELDS: Record<RepositoryCreateStepId, readonly string[]> = {
  [REPOSITORY_CREATE_STEPS.INFORMATION]: ['title', 'description', 'keywords'],
  [REPOSITORY_CREATE_STEPS.PROJECT]: [
    'project_type',
    'project_period_id',
    'lead_user_id',
    'career',
    'academic_degree',
  ],
  [REPOSITORY_CREATE_STEPS.COLLABORATORS]: ['member_ids'],
};

/** Step that shows a server error; `member_ids.0` belongs to `member_ids`. */
export const stepWithErrors = (
  steps: RepositoryCreateStep[],
  errors: Record<string, string>,
): RepositoryCreateStep | undefined => {
  const keys = Object.keys(errors).map((key) => key.split('.')[0]);

  return steps.find((step) =>
    STEP_FIELDS[step.id].some((field) => keys.includes(field)),
  );
};
