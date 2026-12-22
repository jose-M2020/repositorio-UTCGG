export type CatalogAdvisorHit = {
  id: number;
  full_name: string;
  job_title: string | null;
  company_name: string | null;
  email_masked: string | null;
  affiliation_id: number | null;
};

export type CatalogCompanyHit = {
  id: number;
  name: string;
  rfc: string | null;
  sector: string | null;
};

export type PersonDuplicateHit = {
  id: number;
  full_name: string;
  strength: string;
  reason: string;
  company_name: string | null;
};

export type CompanyDuplicateHit = {
  id: number;
  name: string;
  strength: string;
  reason: string;
  rfc: string | null;
};

export type DraftAdvisor = {
  first_name: string;
  last_name: string;
  second_last_name: string;
  email: string;
  phone: string;
};

/** Catalog searches need 3+ characters (BA-R6: the catalog isn't browsable). */
export const MIN_CATALOG_QUERY = 3;

export type PanelMode = 'idle' | 'search' | 'create' | 'change';

export const EMPTY_DRAFT_ADVISOR: DraftAdvisor = {
  first_name: '',
  last_name: '',
  second_last_name: '',
  email: '',
  phone: '',
};
