import { lazy, Suspense, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { AUTH_ABILITIES, type Auth } from '@/features/auth/types';
import {
  OverflowTabs,
  overflowTabsPageHeader,
} from '@/shared/components/overflow-tabs';
import { UserHeader } from '../components/show/UserHeader';
import {
  USER_SHOW_TAB_REGISTRY,
  type UserShowTabPanelContext,
} from '../components/show/tabs/registry';
import { useUserShowTabNavigation } from '../hooks/useUserShowTabNavigation';
import type {
  AcademicPeriodOption,
  CareerFormPolicy,
  CareerOption,
  RoleOption,
  UserListItem,
  UserTypeOption,
} from '../types';
import type {
  AccountExtras,
  AdvisingData,
  CareerAssignmentRow,
  ProjectsData,
  TrajectoryData,
  UserShowDetails,
  UserShowTab,
  UserShowTabId,
  UserSummaryExtras,
} from '../types/show';

const UserFormDialog = lazy(() =>
  import('../components/form/UserFormDialog').then((module) => ({
    default: module.UserFormDialog,
  })),
);

type UserShowContainerProps = {
  user: UserShowDetails;
  tabs: UserShowTab[];
  activeTab: UserShowTabId;
  academicPeriodOptions: AcademicPeriodOption[];
  defaultAcademicPeriodId: number | null;
  summary?: UserSummaryExtras | null;
  trajectory?: TrajectoryData;
  projects?: ProjectsData;
  account?: AccountExtras;
  careerAssignments?: CareerAssignmentRow[];
  advising?: AdvisingData;
  roles?: RoleOption[];
  careers?: string[];
  careerOptions?: CareerOption[];
  careerPolicy?: CareerFormPolicy | null;
  userTypes?: UserTypeOption[];
};

export const UserShowContainer = ({
  user,
  tabs,
  activeTab,
  academicPeriodOptions,
  defaultAcademicPeriodId,
  summary,
  trajectory,
  projects,
  account,
  careerAssignments,
  advising,
  roles = [],
  careerOptions = [],
  careerPolicy = null,
  userTypes = [],
}: UserShowContainerProps) => {
  const { abilities } = usePage<{ auth: Auth }>().props.auth;
  const canEdit = abilities[AUTH_ABILITIES.USERS_EDIT];
  const [editOpen, setEditOpen] = useState(false);
  const [editDialogMounted, setEditDialogMounted] = useState(false);

  const { resolvedSection, mountedTabs, handleTabChange } =
    useUserShowTabNavigation({
      userId: user.id,
      tabs,
      activeTab,
    });

  const handleEdit = () => {
    setEditDialogMounted(true);
    setEditOpen(true);
  };

  const panelContext: UserShowTabPanelContext = {
    user,
    activeTab: resolvedSection,
    summary,
    trajectory,
    projects,
    account,
    careerAssignments,
    advising,
    onNavigateTab: handleTabChange,
  };

  const editUser: UserListItem = {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    second_last_name: user.second_last_name,
    email: user.email,
    user_type: (user.user_type as UserListItem['user_type']) ?? null,
    career: user.career,
    status: user.status,
    created_at: user.created_at ?? '',
    roles: user.roles.map((role, index) => ({
      id: index + 1,
      name: role.name,
      label: role.label,
    })),
  };

  return (
    <main className="flex flex-1 flex-col">
      <header className={overflowTabsPageHeader}>
        <div className="page-container space-y-4 pt-8">
          <UserHeader
            user={user}
            academicPeriodOptions={academicPeriodOptions}
            defaultAcademicPeriodId={defaultAcademicPeriodId}
            canEdit={canEdit}
            onEdit={handleEdit}
          />

          <OverflowTabs
            value={resolvedSection}
            onValueChange={handleTabChange}
            aria-label="Secciones del perfil"
            overflowLabel="Más"
            items={tabs.map((tab) => ({
              value: tab.id,
              label: tab.label,
            }))}
          />
        </div>
      </header>

      <div className="page-container space-y-6 py-6">
        {tabs.map((tab) => {
          if (!mountedTabs.has(tab.id)) {
            return null;
          }

          const definition = USER_SHOW_TAB_REGISTRY[tab.id];
          const isActive = tab.id === resolvedSection;

          return (
            <div
              key={tab.id}
              role="tabpanel"
              hidden={!isActive}
              className={cn(!isActive && 'hidden')}
            >
              {definition.render(panelContext)}
            </div>
          );
        })}
      </div>

      {canEdit && careerPolicy && editDialogMounted ? (
        <Suspense fallback={null}>
          <UserFormDialog
            mode="edit"
            user={editUser}
            roles={roles}
            careers={careerOptions.length > 0 ? careerOptions : []}
            careerPolicy={careerPolicy}
            userTypes={userTypes}
            open={editOpen}
            onOpenChange={setEditOpen}
          />
        </Suspense>
      ) : null}
    </main>
  );
};
