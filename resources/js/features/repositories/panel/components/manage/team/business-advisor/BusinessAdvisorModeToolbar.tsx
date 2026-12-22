import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui';
import type { PanelMode } from '../../../../types/businessAdvisor';

type BusinessAdvisorModeToolbarProps = {
  mode: PanelMode;
  canSearch: boolean;
  canCreate: boolean;
  hasSelectedAdvisor: boolean;
  onModeChange: (mode: PanelMode) => void;
};

export const BusinessAdvisorModeToolbar = ({
  mode,
  canSearch,
  canCreate,
  hasSelectedAdvisor,
  onModeChange,
}: BusinessAdvisorModeToolbarProps) => {
  const tabs = (
    [
      ['search', 'Buscar', canSearch],
      ['create', 'Registrar nuevo', canCreate],
      ['change', 'Cambio de empresa', canCreate && hasSelectedAdvisor],
    ] as const
  ).filter(([, , visible]) => visible);

  if (tabs.length < 2) {
    return null;
  }

  return (
    <Tabs
      value={mode}
      onValueChange={(value) => onModeChange(value as PanelMode)}
    >
      <TabsList variant="line">
        {tabs.map(([value, label]) => (
          <TabsTrigger key={value} value={value}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};
