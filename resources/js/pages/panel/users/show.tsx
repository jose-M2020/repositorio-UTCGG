import { Head, setLayoutProps } from '@inertiajs/react';
import { index } from '@/actions/App/Http/Controllers/UserController';
import {
  UserShowContainer,
  type AcademicPeriodOption,
  type AccountExtras,
  type AdvisingData,
  type CareerAssignmentRow,
  type CareerFormPolicy,
  type CareerOption,
  type ProjectsData,
  type RoleOption,
  type TrajectoryData,
  type UserShowDetails,
  type UserShowTab,
  type UserShowTabId,
  type UserSummaryExtras,
  type UserTypeOption,
} from '@/features/users';
import { formatUserName } from '@/shared/lib/formatUserName';

type UsersShowPageProps = {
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
  careerPolicy?: CareerFormPolicy;
  userTypes?: UserTypeOption[];
};

const UsersShowPage = (props: UsersShowPageProps) => {
  setLayoutProps({
    breadcrumbs: [
      { label: 'Usuarios', href: index.url() },
      { label: formatUserName(props.user) },
    ],
  });

  return (
    <>
      <Head title={`${props.user.first_name} ${props.user.last_name}`} />
      <UserShowContainer {...props} />
    </>
  );
};

export default UsersShowPage;
