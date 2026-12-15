import type { AcademicStatus, UserType } from '@/shared/types';
import type { UserAccountStatus } from './index';

export type UserShowTabId =
  | 'summary'
  | 'trajectory'
  | 'projects'
  | 'account'
  | 'careers'
  | 'advising';

export type UserShowTab = {
  id: UserShowTabId;
  label: string;
};

export type PeriodSummary = {
  id: number;
  code: string;
  name: string;
};

export type RoleBadge = {
  name: string;
  label: string;
};

export type StudentProfileDetail = {
  student_number: string | null;
  generation: string | null;
  current_term: number | null;
  total_terms: number | null;
  academic_status: AcademicStatus | string;
  academic_status_label: string;
  curriculum: { id: number; name: string; total_terms: number } | null;
  education_level: { code: string; name: string } | null;
  admission_year: number | null;
  group: string | null;
  shift: string | null;
  shift_label: string | null;
  admission_date: string | null;
  graduation_date: string | null;
  entry_period: PeriodSummary | null;
  term_anchor: PeriodSummary | null;
  status_since: PeriodSummary | null;
  career: { code: string; name: string } | null;
};

export type TeacherProfileDetail = {
  employee_number: string | null;
  primary_career: { code: string; name: string } | null;
  department: string | null;
  specialty: string | null;
  office: string | null;
  academic_degree: string | null;
  academic_degree_label: string | null;
  contract_type: string | null;
  contract_type_label: string | null;
  hired_at: string | null;
  public_bio: string | null;
  research_lines: string[];
  orcid: string | null;
  can_be_advisor: boolean;
};

export type StaffProfileDetail = {
  employee_number: string | null;
  job_title: string;
  department: string | null;
  office: string | null;
  hired_at: string | null;
};

export type UserShowDetails = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name: string | null;
  email: string;
  email_verified_at: string | null;
  phone: string | null;
  avatar_url: string | null;
  user_type?: UserType | string | null;
  career: string | null;
  career_name: string | null;
  status: UserAccountStatus;
  roles: RoleBadge[];
  created_at: string | null;
  last_login_at: string | null;
  must_change_password: boolean;
  deleted_at: string | null;
  student_profile?: StudentProfileDetail | null;
  teacher_profile?: TeacherProfileDetail | null;
  staff_profile?: StaffProfileDetail | null;
};

export type UserAlert = {
  code: string;
  severity: string;
  message: string;
  href: string | null;
};

export type TimelineNode = {
  term_number: number;
  state: 'completed' | 'current' | 'pending' | 'paused' | 'dropped' | string;
  state_label: string;
  period: PeriodSummary | null;
};

export type TimelineStage = {
  id: number;
  position: number;
  first_term_number: number;
  total_terms: number;
  last_term_number: number;
  degree_title: string | null;
  education_level: string | null;
  status: string | null;
  status_label: string | null;
};

export type TimelineMarker = {
  term_number: number;
  project_type: string | null;
  project_type_code: string | null;
  is_mandatory: boolean;
};

export type TimelineData = {
  generation: string | null;
  estimated_graduation: string | null;
  stages: TimelineStage[];
  nodes: TimelineNode[];
  markers: TimelineMarker[];
};

export type PaceBadge = {
  status: string;
  lag_terms: number | null;
  expected_term: number | null;
  label: string;
};

export type CurrentActivity = {
  participation_id: number;
  project_type: string | null;
  period: PeriodSummary | null;
  repository: { title: string; slug: string } | null;
  primary_advisor: string | null;
  outside_plan: boolean;
};

export type UserSummaryExtras = {
  timeline: TimelineData;
  pace: PaceBadge | null;
  alerts: UserAlert[];
  current_activity: CurrentActivity | null;
};

export type StageRecordDetail = {
  id: number;
  status: string;
  status_label: string;
  degree_title: string | null;
  education_level: string | null;
  started_period: PeriodSummary | null;
  graduated_period: PeriodSummary | null;
  graduated_at: string | null;
  titled_at: string | null;
};

export type PlanRequirementProgress = {
  id: number;
  term_number: number;
  project_type: string | null;
  project_type_code: string | null;
  is_mandatory: boolean;
  state: 'completed' | 'in_progress' | 'pending' | string;
  state_label: string;
  outside_plan: boolean;
};

export type TermChangeRow = {
  id: number;
  created_at: string | null;
  from_term: number | null;
  to_term: number | null;
  period: PeriodSummary | null;
  reason: string;
  reason_label: string;
  from_curriculum: string | null;
  to_curriculum: string | null;
  note: string | null;
  changed_by: string | null;
};

export type TrajectoryData = {
  stages: StageRecordDetail[];
  plan_requirements: PlanRequirementProgress[];
  cycle_details: {
    entry_period: PeriodSummary | null;
    term_anchor: PeriodSummary | null;
    status_since: PeriodSummary | null;
    admission_date: string | null;
    graduation_date: string | null;
  } | null;
  term_changes: TermChangeRow[];
};

export type ParticipationRow = {
  id: number;
  status: string;
  status_label: string;
  term_number: number | null;
  override_reason: string | null;
  outside_plan: boolean;
  period: PeriodSummary | null;
  project_type: string | null;
  project_period_id: number;
};

export type RepositoryIndexRow = {
  id: number;
  title: string;
  slug: string;
  is_public: boolean;
  project_type: string | null;
  period: PeriodSummary | null;
  primary_advisor: string | null;
};

export type ProjectsData = {
  participations: ParticipationRow[];
  repositories: RepositoryIndexRow[];
};

export type AccountExtras = {
  curp_masked: string | null;
  has_curp: boolean;
};

export type CareerAssignmentRow = {
  id: number;
  career_code: string | null;
  career_name: string | null;
  position: string;
  position_label: string;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
};

export type AdvisingCapacityRow = {
  id: number;
  period: PeriodSummary | null;
  project_type: string | null;
  max_projects: number | null;
  assigned_count: number;
  is_available: boolean;
  notes: string | null;
  saturation: number | null;
};

export type AdvisingAssignmentRow = {
  id: number;
  role: string;
  assigned_at: string | null;
  released_at: string | null;
  override_reason: string | null;
  repository: { id: number; title: string; slug: string } | null;
  period: PeriodSummary | null;
  project_type: string | null;
};

export type AdvisingData = {
  capacities: AdvisingCapacityRow[];
  assignments: AdvisingAssignmentRow[];
};
