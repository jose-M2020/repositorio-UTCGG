/** Envelope of every paginated JSON endpoint; only the fields the client reads. */
export type PaginatedResponse<T> = {
  data: T[];
  current_page: number;
  last_page: number;
};
