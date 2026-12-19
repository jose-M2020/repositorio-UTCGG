import { Button } from '@/shared/components/ui';
import { cn } from '@/shared/lib/cn';
import type { PanelMode } from '../../../../types/businessAdvisor';

type BusinessAdvisorModeToolbarProps = {
  mode: PanelMode;
  canSearch: boolean;
  canCreate: boolean;
  hasSelectedAdvisor: boolean;
  onModeChange: (mode: PanelMode) => void;
  onClose: () => void;
};

export const BusinessAdvisorModeToolbar = ({
  mode,
  canSearch,
  canCreate,
  hasSelectedAdvisor,
  onModeChange,
  onClose,
}: BusinessAdvisorModeToolbarProps) => {
  const tabs = (
    [
      ['search', 'Buscar', canSearch],
      ['create', 'Registrar nuevo', canCreate],
      ['change', 'Cambio de empresa', canCreate && hasSelectedAdvisor],
    ] as const
  ).filter(([, , visible]) => visible);

  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map(([value, label]) => (
        <button
          key={value}
          type="button"
          onClick={() => onModeChange(value)}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
            mode === value
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground',
          )}
        >
          {label}
        </button>
      ))}
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="ml-auto"
        onClick={onClose}
      >
        Cerrar
      </Button>
    </div>
  );
};
