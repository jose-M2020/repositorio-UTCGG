import type { RepositoryFormErrors } from '../../shared/types';
import type { StaffCreateOptions } from '../types/api';
import type { StaffProject } from '../types/staffProject';

const projectTypeOf = (project: StaffProject, options: StaffCreateOptions) =>
  options.project_types.find((type) => type.code === project.projectType);

export const requiresPeriod = (
  project: StaffProject,
  options: StaffCreateOptions,
): boolean => projectTypeOf(project, options)?.requires_period ?? false;

export const hasOpenTeam = (
  project: StaffProject,
  options: StaffCreateOptions,
): boolean => projectTypeOf(project, options)?.has_open_team ?? false;

export const needsLead = (
  project: StaffProject,
  options: StaffCreateOptions,
): boolean => project.withLead || requiresPeriod(project, options);

export const openPeriodsFor = (
  projectType: string,
  options: StaffCreateOptions,
) => options.periods.filter((period) => period.project_type === projectType);

export const staffProjectErrors = (
  project: StaffProject,
  options: StaffCreateOptions,
): RepositoryFormErrors => {
  const errors: RepositoryFormErrors = {};

  if (!project.projectType) {
    return { project_type: 'Selecciona el tipo de proyecto.' };
  }

  if (requiresPeriod(project, options) && !project.periodId) {
    errors.project_period_id = 'Selecciona el periodo de proyecto.';
  }

  if (!needsLead(project, options) && !project.career) {
    errors.career = 'Selecciona la carrera del proyecto.';
  }

  return errors;
};

export const staffTeamErrors = (
  project: StaffProject,
  options: StaffCreateOptions,
): RepositoryFormErrors =>
  needsLead(project, options) && !project.lead
    ? { lead_user_id: 'Selecciona al alumno titular.' }
    : {};
