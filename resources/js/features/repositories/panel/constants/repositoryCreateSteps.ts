import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateOptions,
} from '../types/api';

export const REPOSITORY_CREATE_STEPS = {
  INFORMATION: 'information',
  PROJECT: 'project',
  TEAM: 'team',
} as const;

export type RepositoryCreateStepId =
  (typeof REPOSITORY_CREATE_STEPS)[keyof typeof REPOSITORY_CREATE_STEPS];

export type RepositoryCreateStep = {
  id: RepositoryCreateStepId;
  label: string;
  description: string;
};

const CREATE_STEPS: RepositoryCreateStep[] = [
  {
    id: REPOSITORY_CREATE_STEPS.INFORMATION,
    label: 'Información',
    description: 'Nombre y descripción',
  },
  {
    id: REPOSITORY_CREATE_STEPS.PROJECT,
    label: 'Proyecto',
    description: 'Tipo y periodo',
  },
  {
    id: REPOSITORY_CREATE_STEPS.TEAM,
    label: 'Equipo',
    description: 'Titular y colaboradores',
  },
];

/** Academic users with a single project have nothing to choose in Proyecto. */
export const createStepsFor = (
  options: RepositoryCreateOptions,
): RepositoryCreateStep[] =>
  options.mode === REPOSITORY_CREATE_MODES.STAFF || options.projects.length > 1
    ? CREATE_STEPS
    : CREATE_STEPS.filter(
        (step) => step.id !== REPOSITORY_CREATE_STEPS.PROJECT,
      );

const STEP_FIELDS: Record<RepositoryCreateStepId, readonly string[]> = {
  [REPOSITORY_CREATE_STEPS.INFORMATION]: ['title', 'description', 'keywords'],
  [REPOSITORY_CREATE_STEPS.PROJECT]: [
    'project_type',
    'project_period_id',
    'career',
    'academic_degree',
  ],
  [REPOSITORY_CREATE_STEPS.TEAM]: ['lead_user_id', 'member_ids'],
};

/** `member_ids.0` belongs to `member_ids`. */
export const stepHasErrors = (
  step: RepositoryCreateStep,
  errors: Record<string, string>,
): boolean =>
  Object.keys(errors).some((key) =>
    STEP_FIELDS[step.id].includes(key.split('.')[0]),
  );
