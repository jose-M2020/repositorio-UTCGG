import type { StaffProject } from '../types/staffProject';

/** Whether a project without a period has a lead (alumno titular). */
export const PROJECT_LEAD_OPTIONS = {
  WITH_LEAD: 'with_lead',
  WITHOUT_LEAD: 'without_lead',
} as const;

export const EMPTY_STAFF_PROJECT: StaffProject = {
  projectType: '',
  periodId: '',
  withLead: true,
  lead: null,
  career: '',
  level: '',
};
