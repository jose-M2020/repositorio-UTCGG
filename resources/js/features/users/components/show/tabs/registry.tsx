import { lazy, type ReactNode } from 'react';
import { SummaryTab } from './SummaryTab';
import type {
  AccountExtras,
  AdvisingData,
  CareerAssignmentRow,
  ProjectsData,
  TrajectoryData,
  UserShowDetails,
  UserShowTabId,
  UserSummaryExtras,
} from '../../../types/show';
import { LazyTabPanel } from './TabPanelFallback';

const AccountTab = lazy(() =>
  import('./AccountTab').then((module) => ({ default: module.AccountTab })),
);
const ProjectsTab = lazy(() =>
  import('./ProjectsTab').then((module) => ({ default: module.ProjectsTab })),
);
const TrajectoryTab = lazy(() =>
  import('./TrajectoryTab').then((module) => ({
    default: module.TrajectoryTab,
  })),
);
const AdvisingTab = lazy(() =>
  import('./teacher/AdvisingTab').then((module) => ({
    default: module.AdvisingTab,
  })),
);
const CareerAssignmentsTab = lazy(() =>
  import('./teacher/CareerAssignmentsTab').then((module) => ({
    default: module.CareerAssignmentsTab,
  })),
);

export type UserShowTabPanelContext = {
  user: UserShowDetails;
  activeTab: UserShowTabId;
  summary?: UserSummaryExtras | null;
  trajectory?: TrajectoryData;
  projects?: ProjectsData;
  account?: AccountExtras;
  careerAssignments?: CareerAssignmentRow[];
  advising?: AdvisingData;
  onNavigateTab: (tab: string) => void;
};

type UserShowTabDefinition = {
  id: UserShowTabId;
  /** Inertia partial props to request when this tab becomes active. */
  onlyProps: string[];
  render: (context: UserShowTabPanelContext) => ReactNode;
};

/**
 * Front registry for user show panels.
 * Visibility / labels still come from the backend `tabs` prop (by user_type).
 * Adding a tab: register here + expose it from UserShowPresenter::tabsFor.
 */
export const USER_SHOW_TAB_REGISTRY: Record<
  UserShowTabId,
  UserShowTabDefinition
> = {
  summary: {
    id: 'summary',
    onlyProps: ['summary', 'activeTab'],
    render: ({ user, summary, onNavigateTab }) => (
      <SummaryTab
        user={user}
        summary={summary}
        onNavigateTab={onNavigateTab}
      />
    ),
  },
  trajectory: {
    id: 'trajectory',
    onlyProps: ['trajectory', 'activeTab'],
    render: ({ trajectory, activeTab }) => (
      <LazyTabPanel>
        <TrajectoryTab
          trajectory={trajectory}
          loading={trajectory === undefined && activeTab === 'trajectory'}
        />
      </LazyTabPanel>
    ),
  },
  projects: {
    id: 'projects',
    onlyProps: ['projects', 'activeTab'],
    render: ({ projects, activeTab }) => (
      <LazyTabPanel>
        <ProjectsTab
          projects={projects}
          loading={projects === undefined && activeTab === 'projects'}
        />
      </LazyTabPanel>
    ),
  },
  account: {
    id: 'account',
    onlyProps: ['account', 'activeTab'],
    render: ({ user, account }) => (
      <LazyTabPanel>
        <AccountTab user={user} account={account} />
      </LazyTabPanel>
    ),
  },
  careers: {
    id: 'careers',
    onlyProps: ['careerAssignments', 'activeTab'],
    render: ({ careerAssignments, activeTab }) => (
      <LazyTabPanel>
        <CareerAssignmentsTab
          assignments={careerAssignments}
          loading={
            careerAssignments === undefined && activeTab === 'careers'
          }
        />
      </LazyTabPanel>
    ),
  },
  advising: {
    id: 'advising',
    onlyProps: ['advising', 'activeTab'],
    render: ({ advising, activeTab }) => (
      <LazyTabPanel>
        <AdvisingTab
          advising={advising}
          loading={advising === undefined && activeTab === 'advising'}
        />
      </LazyTabPanel>
    ),
  },
};

export const userShowTabOnlyProps = (
  tabId: UserShowTabId,
): string[] => USER_SHOW_TAB_REGISTRY[tabId].onlyProps;
