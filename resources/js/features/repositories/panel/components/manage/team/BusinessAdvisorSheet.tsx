import { Link } from '@inertiajs/react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui';
import { show as privacyNotice } from '@/routes/privacy-notice';
import type { Repository } from '../../../../shared/types';
import { useBusinessAdvisorPanel } from '../../../hooks/useBusinessAdvisorPanel';
import { BusinessAdvisorCreateForm } from './business-advisor/BusinessAdvisorCreateForm';
import { BusinessAdvisorModeToolbar } from './business-advisor/BusinessAdvisorModeToolbar';
import { BusinessAdvisorSearchPanel } from './business-advisor/BusinessAdvisorSearchPanel';

type BusinessAdvisorPanel = ReturnType<typeof useBusinessAdvisorPanel>;

type BusinessAdvisorSheetProps = {
  repository: Repository;
  panel: BusinessAdvisorPanel;
  canSearch: boolean;
  canCreate: boolean;
};

const sheetClassName =
  'w-full max-w-none gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg';

export const BusinessAdvisorSheet = ({
  repository,
  panel,
  canSearch,
  canCreate,
}: BusinessAdvisorSheetProps) => {
  return (
    <Sheet
      open={panel.mode !== 'idle'}
      onOpenChange={(open) => {
        if (!open) {
          panel.closePanel();
        }
      }}
    >
      <SheetContent className={sheetClassName}>
        <SheetHeader className="px-6 pr-14">
          <SheetTitle>
            {panel.mode === 'change'
              ? 'Actualizar datos'
              : panel.mode === 'create'
                ? 'Registrar asesor empresarial'
                : 'Buscar asesor empresarial'}
          </SheetTitle>
          <SheetDescription>
            Busca en el catálogo antes de registrar una persona nueva.
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pt-2 pb-6">
          <BusinessAdvisorModeToolbar
            mode={panel.mode}
            canSearch={canSearch}
            canCreate={canCreate}
            hasSelectedAdvisor={Boolean(panel.selectedAdvisor)}
            onModeChange={panel.setMode}
            onClose={panel.closePanel}
          />

          {panel.searchError ? (
            <p className="text-sm text-destructive">{panel.searchError}</p>
          ) : null}

          {panel.mode === 'search' ? (
            <BusinessAdvisorSearchPanel
              advisorQuery={panel.advisorQuery}
              onAdvisorQueryChange={panel.setAdvisorQuery}
              advisorHits={panel.advisorHits}
              onSelectExisting={panel.handleSelectExisting}
              onOpenCreate={panel.openCreate}
            />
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
              onCancel={panel.closePanel}
              onSuccess={panel.closePanel}
            />
          ) : null}

          <p className="text-xs text-muted-foreground">
            Al registrar datos de contacto aplica el{' '}
            <Link
              href={privacyNotice.url()}
              className="underline underline-offset-4"
            >
              aviso de privacidad
            </Link>
            .
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};
