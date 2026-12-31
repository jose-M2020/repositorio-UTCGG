export type RepositoryAdditionalCareer = {
  id: number;
  career_id: number;
  code: string;
  name: string;
};

export type RepositoryCareerOption = {
  id: number;
  code: string;
  name: string;
};

export type RepositoryBusinessAdvisorHistoryItem = {
  id: number;
  full_name: string;
  job_title: string | null;
  company_name: string | null;
  acceptance_status_label: string;
  assigned_at: string | null;
  released_at: string | null;
};

export type RepositoryMember = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name?: string | null;
  email: string;
  career_name?: string | null;
  /** Staff member in charge of the project, not an academic user. */
  is_responsible?: boolean;
  /** Alumno titular of the project. */
  is_lead?: boolean;
};

export type RepositoryFileItem = {
  id: number;
  original_name: string;
  file_type: string;
  is_public: boolean;
  url?: string;
};

export type RepositoryAdvisorSummary = {
  id: number;
  user_id?: number;
  name: string | null;
  email?: string | null;
  role?: 'primary' | 'co_advisor';
  role_label?: string;
  assigned_at: string | null;
  released_at?: string | null;
  override_reason?: string | null;
  load?: number | null;
  capacity?: number | null;
};

export type EligibleAdvisorOption = {
  id: number;
  name: string;
  load: number;
  capacity: number;
  label: string;
};

export type RepositoryAddress = {
  id?: number;
  street_line: string;
  street_line_2?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
  references?: string | null;
  formatted?: string;
};

export type RepositoryCompany = {
  id?: number;
  name: string;
  rfc?: string | null;
  sector?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: RepositoryAddress | null;
  notes?: string | null;
  status?: string | null;
  status_label?: string | null;
};

export type RepositoryBusinessAdvisor = {
  id?: number;
  business_advisor_id?: number | null;
  affiliation_id?: number | null;
  first_name: string;
  last_name: string;
  second_last_name?: string | null;
  email?: string | null;
  phone?: string | null;
  job_title?: string | null;
  department?: string | null;
  notes?: string | null;
  acceptance_status?: string;
  acceptance_status_label?: string | null;
  confirmed_via?: string | null;
  confirmed_via_label?: string | null;
  confirmed_at?: string | null;
  confirmation_expires_at?: string | null;
  full_name?: string;
  catalog_status?: string | null;
  catalog_status_label?: string | null;
};

export const READINESS_KEYS = {
  PERIOD: 'period',
  ACADEMIC_ADVISOR: 'academic_advisor',
  BUSINESS_ADVISOR: 'business_advisor',
  BA_CONFIRMED: 'ba_confirmed',
  IMAGES: 'images',
  DOCUMENTS: 'documents',
} as const;

export const READINESS_ACTIONS = {
  ASSIGN_ADVISOR: 'assign_advisor',
  ATTACH_BUSINESS_ADVISOR: 'attach_business_advisor',
  UPLOAD_FILE: 'upload_file',
  UPLOAD_IMAGE: 'upload_image',
} as const;

export type ReadinessAction =
  (typeof READINESS_ACTIONS)[keyof typeof READINESS_ACTIONS];

export type RepositoryCurriculum = {
  id: number;
  name: string;
};

export type ReadinessItem = {
  key: (typeof READINESS_KEYS)[keyof typeof READINESS_KEYS];
  label: string;
  required: boolean;
  done: boolean;
  action: ReadinessAction | null;
};

export type Repository = {
  id: number;
  title: string;
  slug: string;
  description: string;
  project_type: string;
  project_type_name?: string | null;
  requires_academic_advisor?: boolean;
  requires_business_advisor?: boolean;
  academic_degree: string;
  academic_degree_name?: string | null;
  keywords: string;
  is_public: boolean;
  career: string;
  career_name?: string | null;
  additional_careers?: RepositoryAdditionalCareer[];
  project_period_id?: number | null;
  project_period?: {
    id: number;
    name: string;
    status: string;
    status_label?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
  } | null;
  academic_period?: {
    id: number;
    name: string;
    status?: string;
    status_label?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
  } | null;
  term_number?: number | null;
  in_plan?: boolean;
  curriculum?: RepositoryCurriculum | null;
  files_count?: number;
  readiness?: ReadinessItem[];
  /** Members and admins; everyone else only consults the project. */
  can_manage?: boolean;
  /** Marked for the featured section of the home page. */
  is_featured?: boolean;
  /** Has the permission and the project is public. */
  can_feature?: boolean;
  can_view_private_files?: boolean;
  can_view_contact?: boolean;
  /** Within the advisor assignment scope, whatever the period status. */
  can_manage_advisors?: boolean;
  can_assign_advisors?: boolean;
  max_co_advisors?: number;
  created_at?: string | null;
  updated_at?: string | null;
  active_advisor?: RepositoryAdvisorSummary | null;
  active_co_advisors?: RepositoryAdvisorSummary[];
  advisor_history?: RepositoryAdvisorSummary[];
  company: RepositoryCompany | null;
  business_advisor?: RepositoryBusinessAdvisor | null;
  business_advisor_history?: RepositoryBusinessAdvisorHistoryItem[];
  generation: string | null;
  can_edit_academic?: boolean;
  can_remove_responsible?: boolean;
  /** The project type has an open team: any career and term can join. */
  has_open_team?: boolean;
  can_manage_team?: boolean;
  created_by: string;
  users: RepositoryMember[];
  files: RepositoryFileItem[];
  images: string[];
  image_urls?: string[];
  cover_url?: string;
  visibility?: 'public' | 'private';
};

export type RepositoryListItem = {
  id: number;
  title: string;
  slug: string;
  description: string;
  career: string;
  project_type: string;
  academic_degree: string;
  is_public: boolean;
  created_at?: string;
  cover_url?: string;
  users?: RepositoryMember[];
};

/** Mirrors App\Enums\RepositoryScope. */
export const REPOSITORY_SCOPES = {
  MINE: 'mine',
  ADVISED: 'advised',
  CAREER: 'career',
  ALL: 'all',
} as const;

export type RepositoryScope =
  (typeof REPOSITORY_SCOPES)[keyof typeof REPOSITORY_SCOPES];

export type RepositoryFilters = {
  query: string;
  career: string[];
  project_type: string[];
  academic_degree: string[];
  year: string[];
};

export type PaginatedRepositories = {
  data: RepositoryListItem[];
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

export type RepositoryFormErrors = Record<string, string>;

export type RepositoryLookups = {
  careers: Record<string, string>;
  project_types: Record<string, string>;
  education_levels: Record<string, string>;
  project_types_meta?: Array<{
    code: string;
    requires_academic_advisor: boolean;
    requires_business_advisor?: boolean;
  }>;
  open_periods?: Array<{
    id: number;
    name: string;
    project_type_code: string;
  }>;
};
