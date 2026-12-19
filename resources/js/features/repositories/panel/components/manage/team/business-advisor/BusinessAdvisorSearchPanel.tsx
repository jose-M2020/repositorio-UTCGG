import { Input } from '@/shared/components/ui';
import type { CatalogAdvisorHit } from '../../../../types/businessAdvisor';

type BusinessAdvisorSearchPanelProps = {
  advisorQuery: string;
  onAdvisorQueryChange: (value: string) => void;
  advisorHits: CatalogAdvisorHit[];
  onSelectExisting: (hit: CatalogAdvisorHit) => void;
  onOpenCreate: () => void;
};

export const BusinessAdvisorSearchPanel = ({
  advisorQuery,
  onAdvisorQueryChange,
  advisorHits,
  onSelectExisting,
  onOpenCreate,
}: BusinessAdvisorSearchPanelProps) => {
  return (
    <div className="space-y-3">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Buscar asesor</span>
        <Input
          value={advisorQuery}
          onChange={(event) => onAdvisorQueryChange(event.target.value)}
          placeholder="Minimo 3 caracteres"
          aria-label="Buscar asesor empresarial"
        />
      </label>
      <ul className="max-h-56 space-y-1 overflow-y-auto">
        {advisorHits.map((hit) => (
          <li key={hit.id}>
            <button
              type="button"
              className="flex w-full flex-col rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
              onClick={() => onSelectExisting(hit)}
            >
              <span className="font-medium">{hit.full_name}</span>
              <span className="text-muted-foreground">
                {[hit.job_title, hit.company_name, hit.email_masked]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {advisorQuery.trim().length >= 3 && advisorHits.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Sin coincidencias.{' '}
          <button
            type="button"
            className="underline"
            onClick={onOpenCreate}
          >
            Registrar nuevo
          </button>
        </p>
      ) : null}
    </div>
  );
};
