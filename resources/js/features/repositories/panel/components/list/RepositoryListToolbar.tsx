import { Search, X } from 'lucide-react';
import { Button } from '@/shared/components/ui';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import type {
  RepositoryListFilterOptions,
  RepositoryListFilters,
} from '../../types/api';
import { RepositoryFilterSelect } from './RepositoryFilterSelect';

const VISIBILITY_OPTIONS = [
  { value: 'public', label: 'Públicos' },
  { value: 'private', label: 'Privados' },
];

type RepositoryListToolbarProps = {
  search: string;
  filters: RepositoryListFilters;
  options: RepositoryListFilterOptions;
  hasFilters: boolean;
  onSearchChange: (value: string) => void;
  onFilterChange: (
    key: Exclude<keyof RepositoryListFilters, 'search'>,
    value: string,
  ) => void;
  onClear: () => void;
};

export const RepositoryListToolbar = ({
  search,
  filters,
  options,
  hasFilters,
  onSearchChange,
  onFilterChange,
  onClear,
}: RepositoryListToolbarProps) => {
  return (
    <div
      role="search"
      aria-label="Buscar y filtrar repositorios"
      className="flex flex-col gap-2 lg:flex-row lg:items-center"
    >
      <InputGroup className="h-9 bg-card lg:max-w-sm">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Título, palabra clave o integrante"
          aria-label="Buscar por título, palabra clave o integrante"
        />
      </InputGroup>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <RepositoryFilterSelect
          label="Carrera"
          allLabel="Todas las carreras"
          value={filters.career}
          options={options.careers}
          onChange={(value) => onFilterChange('career', value)}
        />
        <RepositoryFilterSelect
          label="Tipo de proyecto"
          allLabel="Todos los tipos"
          value={filters.project_type}
          options={options.project_types}
          onChange={(value) => onFilterChange('project_type', value)}
        />
        <RepositoryFilterSelect
          label="Nivel académico"
          allLabel="Todos los niveles"
          value={filters.education_level}
          options={options.education_levels}
          onChange={(value) => onFilterChange('education_level', value)}
        />
        <RepositoryFilterSelect
          label="Visibilidad"
          allLabel="Públicos y privados"
          value={filters.visibility}
          options={VISIBILITY_OPTIONS}
          onChange={(value) => onFilterChange('visibility', value)}
        />
        {hasFilters ? (
          <Button type="button" variant="ghost" size="lg" onClick={onClear}>
            <X aria-hidden="true" />
            Limpiar
          </Button>
        ) : null}
      </div>
    </div>
  );
};
