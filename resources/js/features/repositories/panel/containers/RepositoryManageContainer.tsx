import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { cn } from 'cn';
import { AUTH_ABILITIES } from '@/features/auth';
import {
  OverflowTabs,
  overflowTabsPageHeader,
} from '@/shared/components/overflow-tabs';
import type {
  EligibleAdvisorOption,
  Repository,
  RepositoryCareerOption,
  RepositoryLookups,
} from '../../shared/types';
import { READINESS_ACTIONS, type ReadinessAction } from '../../shared/types';
import { AttentionBanner } from '../components/manage/overview/AttentionBanner';
import { EditRepositorySheet } from '../components/manage/settings/EditRepositorySheet';
import { RepositoryHeader } from '../components/manage/RepositoryHeader';
import { MANAGE_TABS, useManageTab } from '../hooks/useManageTab';
import { FilesTab } from '../components/manage/files/FilesTab';
import { OverviewTab } from '../components/manage/overview/OverviewTab';
import { SettingsTab } from '../components/manage/settings/SettingsTab';
import { TeamTab } from '../components/manage/team/TeamTab';
import {
  ASSIGN_ADVISOR_MODES,
  type AssignAdvisorMode,
} from '../components/manage/team/AssignAdvisorSheet';

type RepositoryManageContainerProps = {
  repository: Repository;
  lookups: RepositoryLookups;
  eligibleAdvisors?: EligibleAdvisorOption[];
  careerOptions?: RepositoryCareerOption[];
};

export const RepositoryManageContainer = ({
  repository,
  lookups,
  eligibleAdvisors = [],
  careerOptions = [],
}: RepositoryManageContainerProps) => {
  const { flash, auth } = usePage().props;
  const canAssignAdvisors = Boolean(
    repository.can_assign_advisors && auth.abilities[AUTH_ABILITIES.ADVISORS_ASSIGN],
  );
  const canAttachBusinessAdvisor = Boolean(
    auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_ATTACH],
  );
  const readiness = (repository.readiness ?? []).map((item) => {
    if (item.action === READINESS_ACTIONS.ASSIGN_ADVISOR && !canAssignAdvisors) {
      return { ...item, action: null };
    }

    if (
      item.action === READINESS_ACTIONS.ATTACH_BUSINESS_ADVISOR &&
      !canAttachBusinessAdvisor
    ) {
      return { ...item, action: null };
    }

    return item;
  });
  const { tab, handleTabChange } = useManageTab(repository.slug);
  const [advisorSheetMode, setAdvisorSheetMode] = useState<AssignAdvisorMode | null>(null);
  const [businessSearchRequest, setBusinessSearchRequest] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const fileCount = repository.files_count ?? repository.files.length;

  const handleAttention = (action: ReadinessAction) => {
    if (action === READINESS_ACTIONS.UPLOAD_FILE) {
      handleTabChange(MANAGE_TABS.FILES);
      setUploadOpen(true);
      return;
    }

    handleTabChange(MANAGE_TABS.TEAM);

    if (action === READINESS_ACTIONS.ASSIGN_ADVISOR) {
      setAdvisorSheetMode(ASSIGN_ADVISOR_MODES.ASSIGN);
    }

    if (action === READINESS_ACTIONS.ATTACH_BUSINESS_ADVISOR) {
      setBusinessSearchRequest(true);
    }
  };

  return (
    <main className="flex flex-1 flex-col">
      <header className={overflowTabsPageHeader}>
        <div className="page-container space-y-4 pt-8">
          <RepositoryHeader repository={repository} onEdit={() => setEditOpen(true)} />
          <OverflowTabs
            value={tab}
            onValueChange={handleTabChange}
            aria-label="Secciones del repositorio"
            overflowLabel="Más"
            items={[
              { value: MANAGE_TABS.OVERVIEW, label: 'Resumen' },
              { value: MANAGE_TABS.TEAM, label: 'Equipo' },
              {
                value: MANAGE_TABS.FILES,
                label: 'Archivos',
                badge: fileCount,
              },
              { value: MANAGE_TABS.SETTINGS, label: 'Configuración' },
            ]}
          />
        </div>
      </header>

      <div className="page-container space-y-6 py-6">
        {flash.status ? (
          <p
            role="status"
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
          >
            {flash.status}
          </p>
        ) : null}

        <AttentionBanner items={readiness} onAction={handleAttention} />

        <div
          role="tabpanel"
          hidden={tab !== MANAGE_TABS.OVERVIEW}
          className={cn(tab !== MANAGE_TABS.OVERVIEW && 'hidden')}
        >
          <OverviewTab repository={repository} />
        </div>
        <div
          role="tabpanel"
          hidden={tab !== MANAGE_TABS.TEAM}
          className={cn(tab !== MANAGE_TABS.TEAM && 'hidden')}
        >
          <TeamTab
            repository={repository}
            eligibleAdvisors={eligibleAdvisors}
            careerOptions={careerOptions}
            advisorSheetMode={advisorSheetMode}
            onAdvisorSheetModeChange={setAdvisorSheetMode}
            businessSearchRequest={businessSearchRequest}
            onBusinessSearchRequestHandled={() => setBusinessSearchRequest(false)}
          />
        </div>
        <div
          role="tabpanel"
          hidden={tab !== MANAGE_TABS.FILES}
          className={cn(tab !== MANAGE_TABS.FILES && 'hidden')}
        >
          <FilesTab
            repository={repository}
            uploadOpen={uploadOpen}
            onUploadOpenChange={setUploadOpen}
          />
        </div>
        <div
          role="tabpanel"
          hidden={tab !== MANAGE_TABS.SETTINGS}
          className={cn(tab !== MANAGE_TABS.SETTINGS && 'hidden')}
        >
          <SettingsTab repository={repository} onEdit={() => setEditOpen(true)} />
        </div>
      </div>

      <EditRepositorySheet
        repository={repository}
        lookups={lookups}
        returnTab={tab}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </main>
  );
};
