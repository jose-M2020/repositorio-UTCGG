import { Head } from '@inertiajs/react';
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
  return (
    <>
      <Head title={`${props.user.first_name} ${props.user.last_name}`} />
      <UserShowContainer {...props} />
    </>
  );
};

export default UsersShowPage;
