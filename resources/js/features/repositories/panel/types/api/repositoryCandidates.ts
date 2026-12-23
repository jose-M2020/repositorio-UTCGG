/** Academic user found by the create page's search. */
export type RepositoryCandidate = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name?: string | null;
  email: string;
  career: string | null;
  career_name: string | null;
  generation: string | null;
};
