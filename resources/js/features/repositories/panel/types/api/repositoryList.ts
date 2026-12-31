import type { RepositoryScope } from '../../../shared/types';

/** Props of GET /account/repositories (App\Services\Repositories\RepositoryPanelList). */
export type RepositoryListRow = {
  id: number;
  slug: string;
  title: string;
  description: string;
  is_public: boolean;
  is_featured: boolean;
  cover_url: string | null;
  career: string | null;
  project_type: string | null;
  academic_period: string | null;
  /** Lead student; null when the project was created without one. */
  lead: string | null;
  students_count: number;
  advisor: string | null;
  /** The type requires an academic advisor and there is none. */
  needs_advisor: boolean;
  business_advisor_unconfirmed: boolean;
  updated_at: string | null;
};

export type RepositoryListPage = {
  data: RepositoryListRow[];
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
  total: number;
  prev_page_url: string | null;
  next_page_url: string | null;
};

export type RepositoryScopeTotal = {
  value: RepositoryScope;
  /** Before search and filters. */
  total: number;
};

export type RepositoryListFilters = {
  search: string;
  career: string;
  project_type: string;
  education_level: string;
  visibility: string;
};

export type RepositoryFilterOption = {
  value: string;
  label: string;
};

export type RepositoryListFilterOptions = {
  careers: RepositoryFilterOption[];
  project_types: RepositoryFilterOption[];
  education_levels: RepositoryFilterOption[];
};
