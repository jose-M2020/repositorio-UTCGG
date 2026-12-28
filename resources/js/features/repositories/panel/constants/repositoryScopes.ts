import { REPOSITORY_SCOPES, type RepositoryScope } from '../../shared/types';

type ScopeCopy = {
  label: string;
  description: string;
  emptyTitle: string;
};

export const REPOSITORY_SCOPE_COPY: Record<RepositoryScope, ScopeCopy> = {
  [REPOSITORY_SCOPES.ALL]: {
    label: 'Todos',
    description: 'Todos los proyectos de la universidad.',
    emptyTitle: 'Todavía no hay repositorios',
  },
  [REPOSITORY_SCOPES.MINE]: {
    label: 'Mis repositorios',
    description: 'Proyectos académicos donde participas.',
    emptyTitle: 'Todavía no participas en un repositorio',
  },
  [REPOSITORY_SCOPES.ADVISED]: {
    label: 'Que asesoro',
    description: 'Proyectos donde eres asesor académico activo.',
    emptyTitle: 'No asesoras ningún repositorio',
  },
  [REPOSITORY_SCOPES.CAREER]: {
    label: 'De mis carreras',
    description: 'Proyectos de las carreras a las que perteneces.',
    emptyTitle: 'Tus carreras todavía no tienen repositorios',
  },
};
