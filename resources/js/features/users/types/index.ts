import type { AcademicStatus, UserType } from '@/shared/types';

export type UserAccountStatus = 'pending_activation' | 'active' | 'inactive';

export type UsersTypeSegment = UserType | '';

export type UserTypeOption = {
  value: UserType;
  label: string;
  /** System roles compatible with this user_type (from UserRoles::rolesForType). */
  roles: Array<{ value: string; label: string }>;
};

export type CareerOption = {
  id: number;
  code: string;
  name: string;
};

export type UserListItem = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name: string | null;
  email: string;
  phone?: string | null;
  student_number?: string | null;
  employee_number?: string | null;
  job_title?: string | null;
  user_type?: UserType | null;
  career: string | null;
  career_ids?: number[];
  can_be_advisor?: boolean | null;
  generation?: string | null;
  current_term?: number | null;
  academic_status?: AcademicStatus | null;
  status: UserAccountStatus;
  created_at: string;
  roles: Array<{ id: number; name: string; label: string }>;
};

export type UserFormValues = {
  id?: number;
  first_name: string;
  last_name: string;
  second_last_name: string;
  email: string;
  career: string;
  role: string | null;
};

export type UserRepositorySummary = {
  id: number;
  title: string;
  slug: string;
  is_public: boolean;
};

export type StudentProfileSummary = {
  generation: string | null;
  current_term: number | null;
  academic_status: string;
  curriculum_name: string | null;
  education_level: string | null;
  term_anchor: string | null;
  entry_period: string | null;
};

export type AcademicPeriodOption = {
  id: number;
  code: string;
  name: string;
};

/** @deprecated Prefer UserShowDetails from `./show`. */
export type UserDetails = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name: string | null;
  email: string;
  user_type?: string | null;
  career: string | null;
  status: UserAccountStatus;
  roles: string[] | Array<{ name: string; label: string }>;
  created_at: string | null;
  student_profile?: StudentProfileSummary | null;
};

export type {
  AccountExtras,
  AdvisingData,
  CareerAssignmentRow,
  ProjectsData,
  TrajectoryData,
  UserShowDetails,
  UserShowTab,
  UserShowTabId,
  UserSummaryExtras,
} from './show';

export type UsersFilters = {
  name: string;
  email: string;
  career: string[];
  role: string[];
  status: string[];
  user_type: UsersTypeSegment;
  academic_status: string[];
  date: string;
  date_range: string[];
};

export type PaginatedUsers = {
  data: UserListItem[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
};

export type UserFormErrors = Record<string, string>;

export type RoleOption = {
  value: string;
  label: string;
  requires_career?: boolean;
};

export type RolePermissionPreview = {
  name: string;
  description: string | null;
};

export type CareerFormPolicy = {
  can_select_career: boolean;
  locked_career: string | null;
  locked_career_label: string | null;
};
