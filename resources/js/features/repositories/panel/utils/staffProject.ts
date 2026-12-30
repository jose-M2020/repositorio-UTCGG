import type { StaffCreateOptions } from '../types/api';
import type { RepositoryCreateData } from '../types/repositoryCreateForm';

const projectTypeOf = (code: string, options: StaffCreateOptions) =>
  options.project_types.find((type) => type.code === code);

export const requiresPeriod = (
  projectType: string,
  options: StaffCreateOptions,
): boolean => projectTypeOf(projectType, options)?.requires_period ?? false;

export const hasOpenTeam = (
  projectType: string,
  options: StaffCreateOptions,
): boolean => projectTypeOf(projectType, options)?.has_open_team ?? false;

export const needsLead = (
  project: Pick<RepositoryCreateData, 'project_type' | 'with_lead'>,
  options: StaffCreateOptions,
): boolean =>
  project.with_lead || requiresPeriod(project.project_type, options);

export const openPeriodsFor = (
  projectType: string,
  options: StaffCreateOptions,
) => options.periods.filter((period) => period.project_type === projectType);
