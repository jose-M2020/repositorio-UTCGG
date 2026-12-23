export type SearchableUser = {
  id: number;
  first_name: string;
  last_name: string;
  second_last_name?: string | null;
  email: string;
  roles?: Array<{ name: string }>;
};
