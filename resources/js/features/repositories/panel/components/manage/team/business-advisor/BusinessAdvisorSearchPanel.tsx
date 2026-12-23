import { SelectionList } from '@/shared/components';
import { Button } from '@/shared/components/ui';
import { MIN_CATALOG_QUERY } from '../../../../constants/businessAdvisor';
import type { CatalogAdvisorHit } from '../../../../types/api';

type BusinessAdvisorSearchPanelProps = {
  advisorQuery: string;
  onAdvisorQueryChange: (value: string) => void;
  advisorHits: CatalogAdvisorHit[];
  selectedId: number | null;
  onSelectedChange: (id: number | null) => void;
  canCreate: boolean;
  onOpenCreate: () => void;
};

export const BusinessAdvisorSearchPanel = ({
  advisorQuery,
  onAdvisorQueryChange,
  advisorHits,
  selectedId,
  onSelectedChange,
  canCreate,
  onOpenCreate,
}: BusinessAdvisorSearchPanelProps) => {
  const hasQuery = advisorQuery.trim().length >= MIN_CATALOG_QUERY;

  return (
    <>
      <SelectionList
        label="Asesores del catálogo"
        items={advisorHits}
        getId={(hit) => hit.id}
        renderItem={(hit) => (
          <span className="block min-w-0">
            <span className="block truncate text-sm font-medium text-foreground">
              {hit.full_name}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {[hit.job_title, hit.company_name, hit.email_masked]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </span>
        )}
        searchPlaceholder="Buscar por nombre (mín. 3 caracteres)"
        onSearchChange={onAdvisorQueryChange}
        emptyText={
          hasQuery
            ? 'Sin coincidencias en el catálogo.'
            : `Escribe al menos ${MIN_CATALOG_QUERY} caracteres para buscar.`
        }
        selectedIds={selectedId === null ? [] : [selectedId]}
        onSelectedChange={(ids) => onSelectedChange(ids[0] ?? null)}
      />
      {hasQuery && advisorHits.length === 0 && canCreate ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={onOpenCreate}
        >
          Registrar nuevo
        </Button>
      ) : null}
    </>
  );
};
