/** Who fills in the create page; the server decides it from the user's type. */
export const REPOSITORY_CREATE_MODES = {
  ACADEMIC: 'academic',
  STAFF: 'staff',
} as const;

export type RepositoryCreateMode =
  (typeof REPOSITORY_CREATE_MODES)[keyof typeof REPOSITORY_CREATE_MODES];

/** Project an academic user can register, with the data already resolved. */
export type RepositoryProjectOption = {
  key: string;
  project_type: string;
  project_type_name: string;
  has_open_team: boolean;
  project_period_id: number;
  period_name: string | null;
  career: string | null;
  career_name: string | null;
  education_level_name: string | null;
  generation: string | null;
};

export type AcademicCreateOptions = {
  mode: typeof REPOSITORY_CREATE_MODES.ACADEMIC;
  projects: RepositoryProjectOption[];
  notices: string[];
};

export type StaffCreateOptions = {
  mode: typeof REPOSITORY_CREATE_MODES.STAFF;
  project_types: Array<{
    code: string;
    name: string;
    requires_period: boolean;
    has_open_team: boolean;
  }>;
  periods: Array<{ id: number; name: string; project_type: string }>;
  careers: Record<string, string>;
  education_levels: Record<string, string>;
};

export type RepositoryCreateOptions =
  | AcademicCreateOptions
  | StaffCreateOptions;
