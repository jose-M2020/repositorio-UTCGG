import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { cn } from 'cn';
import {
  CircleCheck,
  FolderArchive,
  LayoutDashboard,
  Settings2,
  Users,
} from 'lucide-react';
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
import { RepositoryHeader } from '../components/manage/RepositoryHeader';
import { MANAGE_TABS, useManageTab } from '../hooks/useManageTab';
import { FilesTab } from '../components/manage/files/FilesTab';
import type { UploadKind } from '../components/manage/files/UploadFilesDialog';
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
  const canManage = Boolean(repository.can_manage);
  const canAssignAdvisors = Boolean(repository.can_assign_advisors);
  const canAttachBusinessAdvisor = Boolean(
    canManage &&
    auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_ATTACH],
  );
  const readiness = (repository.readiness ?? []).map((item) => {
    if (
      item.action === READINESS_ACTIONS.ASSIGN_ADVISOR &&
      !canAssignAdvisors
    ) {
      return { ...item, action: null };
    }

    if (
      item.action === READINESS_ACTIONS.ATTACH_BUSINESS_ADVISOR &&
      !canAttachBusinessAdvisor
    ) {
      return { ...item, action: null };
    }

    if (
      (item.action === READINESS_ACTIONS.UPLOAD_FILE ||
        item.action === READINESS_ACTIONS.UPLOAD_IMAGE) &&
      !canManage
    ) {
      return { ...item, action: null };
    }

    return item;
  });
  const { tab: requestedTab, handleTabChange } = useManageTab(repository.slug);
  const tab =
    requestedTab === MANAGE_TABS.SETTINGS && !canManage
      ? MANAGE_TABS.OVERVIEW
      : requestedTab;
  const [advisorSheetMode, setAdvisorSheetMode] =
    useState<AssignAdvisorMode | null>(null);
  const [businessSearchRequest, setBusinessSearchRequest] = useState(false);
  const [uploadKind, setUploadKind] = useState<UploadKind | null>(null);
  const fileCount = repository.files_count ?? repository.files.length;

  const handleAttention = (action: ReadinessAction) => {
    if (
      action === READINESS_ACTIONS.UPLOAD_FILE ||
      action === READINESS_ACTIONS.UPLOAD_IMAGE
    ) {
      handleTabChange(MANAGE_TABS.FILES);
      setUploadKind(
        action === READINESS_ACTIONS.UPLOAD_IMAGE ? 'images' : 'files',
      );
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
          <RepositoryHeader repository={repository} readiness={readiness} />
          <OverflowTabs
            value={tab}
            onValueChange={handleTabChange}
            aria-label="Secciones del repositorio"
            overflowLabel="Más"
            items={[
              {
                value: MANAGE_TABS.OVERVIEW,
                label: 'Resumen',
                icon: <LayoutDashboard className="size-4" />,
              },
              {
                value: MANAGE_TABS.TEAM,
                label: 'Equipo',
                icon: <Users className="size-4" />,
              },
              {
                value: MANAGE_TABS.FILES,
                label: 'Archivos',
                icon: <FolderArchive className="size-4" />,
                badge: fileCount,
              },
              ...(canManage
                ? [
                    {
                      value: MANAGE_TABS.SETTINGS,
                      label: 'Configuración',
                      icon: <Settings2 className="size-4" />,
                    },
                  ]
                : []),
            ]}
          />
        </div>
      </header>

      <div className="page-container space-y-6 py-6">
        {flash.status ? (
          <p
            role="status"
            className="flex items-center gap-2 rounded-lg border border-accent bg-accent/25 px-3 py-2 text-sm text-foreground"
          >
            <CircleCheck
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {flash.status}
          </p>
        ) : null}

        {tab !== MANAGE_TABS.OVERVIEW ? (
          <AttentionBanner
            items={readiness}
            onAction={handleAttention}
            onShowDetails={() => handleTabChange(MANAGE_TABS.OVERVIEW)}
          />
        ) : null}

        <div
          role="tabpanel"
          hidden={tab !== MANAGE_TABS.OVERVIEW}
          className={cn(tab !== MANAGE_TABS.OVERVIEW && 'hidden')}
        >
          <OverviewTab
            repository={repository}
            readiness={readiness}
            onAction={handleAttention}
            onManageImages={() => handleTabChange(MANAGE_TABS.FILES)}
          />
        </div>
        <div
          role="tabpanel"
          hidden={tab !== MANAGE_TABS.TEAM}
          className={cn(tab !== MANAGE_TABS.TEAM && 'hidden')}
        >
          <TeamTab
            repository={repository}
            eligibleAdvisors={eligibleAdvisors}
            advisorSheetMode={advisorSheetMode}
            onAdvisorSheetModeChange={setAdvisorSheetMode}
            businessSearchRequest={businessSearchRequest}
            onBusinessSearchRequestHandled={() =>
              setBusinessSearchRequest(false)
            }
          />
        </div>
        <div
          role="tabpanel"
          hidden={tab !== MANAGE_TABS.FILES}
          className={cn(tab !== MANAGE_TABS.FILES && 'hidden')}
        >
          <FilesTab
            repository={repository}
            uploadKind={uploadKind}
            onUploadKindChange={setUploadKind}
          />
        </div>
        {canManage ? (
          <div
            role="tabpanel"
            hidden={tab !== MANAGE_TABS.SETTINGS}
            className={cn(tab !== MANAGE_TABS.SETTINGS && 'hidden')}
          >
            <SettingsTab
              repository={repository}
              lookups={lookups}
              careerOptions={careerOptions}
              active={tab === MANAGE_TABS.SETTINGS}
            />
          </div>
        ) : null}
      </div>
    </main>
  );
};
