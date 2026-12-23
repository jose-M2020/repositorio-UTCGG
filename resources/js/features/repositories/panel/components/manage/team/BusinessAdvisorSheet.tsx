import { useState } from 'react';
import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import type { PanelMode } from '../../../types/businessAdvisor';
import { useBusinessAdvisorPanel } from '../../../hooks/useBusinessAdvisorPanel';
import { BusinessAdvisorCreateForm } from './business-advisor/BusinessAdvisorCreateForm';
import { BusinessAdvisorModeToolbar } from './business-advisor/BusinessAdvisorModeToolbar';
import { BusinessAdvisorSearchPanel } from './business-advisor/BusinessAdvisorSearchPanel';
import { PrivacyNote } from './business-advisor/PrivacyNote';
import {
  teamDrawerBodyClassName,
  teamDrawerClassName,
  teamDrawerFooterClassName,
} from '../../../constants/teamDrawer';

type BusinessAdvisorPanel = ReturnType<typeof useBusinessAdvisorPanel>;

type BusinessAdvisorSheetProps = {
  repository: Repository;
  panel: BusinessAdvisorPanel;
  canSearch: boolean;
  canCreate: boolean;
};

const COPY: Record<Exclude<PanelMode, 'idle'>, [string, string]> = {
  search: [
    'Agregar asesor empresarial',
    'Busca en el catálogo antes de registrar una persona nueva.',
  ],
  create: [
    'Registrar asesor empresarial',
    'Registra a la persona, la empresa donde trabaja y su contacto.',
  ],
  change: [
    'Actualizar datos',
    'Registra la empresa y el contacto actuales de esta persona.',
  ],
};

export const BusinessAdvisorSheet = ({
  repository,
  panel,
  canSearch,
  canCreate,
}: BusinessAdvisorSheetProps) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedHit =
    panel.advisorHits.find((hit) => hit.id === selectedId) ?? null;
  const [title, description] =
    panel.mode === 'idle' ? ['', ''] : COPY[panel.mode];

  const close = () => {
    setSelectedId(null);
    panel.setAdvisorQuery('');
    panel.closePanel();
  };

  const assignSelected = () => {
    if (selectedHit) {
      panel.handleSelectExisting(selectedHit);
      setSelectedId(null);
    }
  };

  return (
    <Sheet
      open={panel.mode !== 'idle'}
      onOpenChange={(open) => (open ? undefined : close())}
    >
      <SheetContent className={teamDrawerClassName}>
        <SheetHeader className="px-6 pr-14">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
          <BusinessAdvisorModeToolbar
            mode={panel.mode}
            canSearch={canSearch}
            canCreate={canCreate}
            hasSelectedAdvisor={Boolean(panel.selectedAdvisor)}
            onModeChange={panel.setMode}
          />
        </SheetHeader>

        {panel.mode === 'search' ? (
          <>
            <div className={teamDrawerBodyClassName}>
              {panel.searchError ? (
                <p role="alert" className="text-sm text-destructive">
                  {panel.searchError}
                </p>
              ) : null}
              <BusinessAdvisorSearchPanel
                advisorQuery={panel.advisorQuery}
                onAdvisorQueryChange={panel.setAdvisorQuery}
                advisorHits={panel.advisorHits}
                selectedId={selectedId}
                onSelectedChange={setSelectedId}
                canCreate={canCreate}
                onOpenCreate={panel.openCreate}
              />
              <PrivacyNote />
            </div>
            <SheetFooter className={teamDrawerFooterClassName}>
              <Button type="button" variant="outline" onClick={close}>
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={!selectedHit}
                onClick={assignSelected}
              >
                Asignar
              </Button>
            </SheetFooter>
          </>
        ) : null}

        {panel.mode === 'create' || panel.mode === 'change' ? (
          <BusinessAdvisorCreateForm
            repositorySlug={repository.slug}
            mode={panel.mode}
            selectedAdvisor={panel.selectedAdvisor}
            selectedCompany={panel.selectedCompany}
            companyQuery={panel.companyQuery}
            onCompanyQueryChange={panel.setCompanyQuery}
            companyHits={panel.companyHits}
            draftAdvisor={panel.draftAdvisor}
            onDraftAdvisorChange={panel.updateDraftAdvisor}
            draftCompanyName={panel.draftCompanyName}
            onDraftCompanyNameChange={panel.setDraftCompanyName}
            draftCompanyRfc={panel.draftCompanyRfc}
            onDraftCompanyRfcChange={panel.setDraftCompanyRfc}
            personDuplicates={panel.personDuplicates}
            companyDuplicateHits={panel.companyDuplicateHits}
            dismissedDuplicates={panel.dismissedDuplicates}
            onDismissDuplicates={() => panel.setDismissedDuplicates(true)}
            onReusePersonDuplicate={panel.reusePersonDuplicate}
            onSelectCompany={panel.selectCompany}
            onClearSelectedCompany={panel.clearSelectedCompany}
            searchError={panel.searchError}
            onCancel={close}
            onSuccess={close}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
