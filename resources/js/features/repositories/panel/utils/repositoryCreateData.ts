import {
  REPOSITORY_CREATE_MODES,
  type AcademicCreateOptions,
  type RepositoryCreateOptions,
  type StaffCreateOptions,
} from '../types/api';
import type { RepositoryCreateData } from '../types/repositoryCreateForm';
import { ownProjectOf } from './ownProject';
import { needsLead, requiresPeriod } from './staffProject';

export const initialCreateData = (
  options: RepositoryCreateOptions,
): RepositoryCreateData => {
  const isStaff = options.mode === REPOSITORY_CREATE_MODES.STAFF;
  const careers = isStaff ? Object.keys(options.careers) : [];

  return {
    title: '',
    description: '',
    keywords: '',
    project_key: isStaff ? '' : (options.projects[0]?.key ?? ''),
    project_type: '',
    project_period_id: '',
    with_lead: true,
    career: careers.length === 1 ? careers[0] : '',
    academic_degree: '',
    lead: null,
    member_ids: [],
  };
};

const staffPayload = (
  data: RepositoryCreateData,
  options: StaffCreateOptions,
) => ({
  project_type: data.project_type,
  ...(requiresPeriod(data.project_type, options)
    ? { project_period_id: data.project_period_id }
    : { with_lead: data.with_lead }),
  ...(needsLead(data, options)
    ? { lead_user_id: data.lead?.id ?? null }
    : { career: data.career, academic_degree: data.academic_degree }),
});

const ownProjectPayload = (
  data: RepositoryCreateData,
  { projects }: AcademicCreateOptions,
) => {
  const project = ownProjectOf(projects, data.project_key);

  return {
    project_type: project.project_type,
    project_period_id: project.project_period_id,
  };
};

/** What the store action receives: only the fields that apply. */
export const toCreatePayload = (
  data: RepositoryCreateData,
  options: RepositoryCreateOptions,
) => ({
  title: data.title,
  description: data.description,
  keywords: data.keywords,
  ...(options.mode === REPOSITORY_CREATE_MODES.STAFF
    ? staffPayload(data, options)
    : ownProjectPayload(data, options)),
  member_ids: data.member_ids,
});
