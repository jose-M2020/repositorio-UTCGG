import type { RepositoryProjectOption } from '../types/api';

/** Project an academic user chose, or the first one they can register. */
export const ownProjectOf = (
  projects: RepositoryProjectOption[],
  key: string,
): RepositoryProjectOption =>
  projects.find((project) => project.key === key) ?? projects[0];
