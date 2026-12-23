import type { DraftAdvisor } from '../types/businessAdvisor';

/** Catalog searches need 3+ characters (BA-R6: the catalog isn't browsable). */
export const MIN_CATALOG_QUERY = 3;

export const EMPTY_DRAFT_ADVISOR: DraftAdvisor = {
  first_name: '',
  last_name: '',
  second_last_name: '',
  email: '',
  phone: '',
};
