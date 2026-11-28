export type AcademicPeriodStatus = 'planned' | 'current' | 'closed';

export type AcademicPeriodItem = {
  id: number;
  code: string;
  name: string;
  sequence: number;
  starts_at: string;
  ends_at: string;
  status: AcademicPeriodStatus;
  status_label: string;
};

export type AcademicPeriodFormValues = {
  id?: number;
  code: string;
  name: string;
  starts_at: string;
  ends_at: string;
};

export type PaginatedAcademicPeriods = {
  data: AcademicPeriodItem[];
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

export type AcademicPeriodFormErrors = Record<string, string>;
