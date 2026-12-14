import { Link, usePage } from '@inertiajs/react';
import { SearchIcon, UserPlusIcon } from 'lucide-react';
import { AUTH_ABILITIES } from '@/features/auth';
import { Button } from '@/shared/components/ui';
import { show as privacyNotice } from '@/routes/privacy-notice';
import type { Repository } from '../../../shared/types';
import { useBusinessAdvisorPanel } from '../../hooks/useBusinessAdvisorPanel';
import { BusinessAdvisorAssignedCard } from './business-advisor/BusinessAdvisorAssignedCard';
import { BusinessAdvisorCreateForm } from './business-advisor/BusinessAdvisorCreateForm';
import { BusinessAdvisorModeToolbar } from './business-advisor/BusinessAdvisorModeToolbar';
import { BusinessAdvisorSearchPanel } from './business-advisor/BusinessAdvisorSearchPanel';

type RepositoryBusinessAdvisorSectionProps = {
  repository: Repository;
};

export const RepositoryBusinessAdvisorSection = ({
  repository,
}: RepositoryBusinessAdvisorSectionProps) => {
  const { auth } = usePage().props;
  const canAttach = auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_ATTACH];
  const canSearch = auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_SEARCH];
  const canCreate = auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_CREATE];
  const canViewContact =
    auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_VIEW_CONTACT];

  const advisor = repository.business_advisor;
  const required = Boolean(repository.requires_business_advisor);

  const panel = useBusinessAdvisorPanel({
    repositorySlug: repository.slug,
    canSearch,
    canCreate,
  });

  if (!required && !advisor && !canAttach) {
    return null;
  }

  return (
    <section className="space-y-4 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Asesor empresarial</h2>
          <p className="text-sm text-muted-foreground">
            Contacto externo de la empresa. Busca en el catalogo o registra uno
            nuevo.
            {required ? ' Recomendado para este tipo de proyecto.' : ''}
          </p>
        </div>
        {canAttach && panel.mode === 'idle' ? (
          <div className="flex flex-wrap gap-2">
            {canSearch ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={panel.openSearch}
              >
                <SearchIcon className="mr-1.5 size-3.5" />
                Buscar
              </Button>
            ) : null}
            {canCreate ? (
              <Button type="button" size="sm" onClick={panel.openCreate}>
                <UserPlusIcon className="mr-1.5 size-3.5" />
                Registrar
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <BusinessAdvisorAssignedCard
        repository={repository}
        canAttach={canAttach}
        canCreate={canCreate}
        canViewContact={canViewContact}
        onOpenChange={panel.openChange}
      />

      {panel.mode !== 'idle' && canAttach ? (
        <div className="space-y-4 rounded-lg border border-dashed border-border p-4">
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
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Al registrar datos de contacto aplica el{' '}
        <Link href={privacyNotice.url()} className="underline">
          aviso de privacidad
        </Link>
        .
      </p>
    </section>
  );
};
