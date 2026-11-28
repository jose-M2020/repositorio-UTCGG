import { Head } from '@inertiajs/react';
import {
  UserShowContainer,
  type AcademicPeriodOption,
  type UserDetails,
  type UserRepositorySummary,
} from '@/features/users';

type UsersShowPageProps = {
  user: UserDetails;
  academicPeriodOptions: AcademicPeriodOption[];
  defaultAcademicPeriodId: number | null;
  publicRepositories: UserRepositorySummary[];
  privateRepositories: UserRepositorySummary[];
};

const UsersShowPage = ({
  user,
  academicPeriodOptions,
  defaultAcademicPeriodId,
  publicRepositories,
  privateRepositories,
}: UsersShowPageProps) => {
  return (
    <>
      <Head title="Detalle de usuario" />
      <UserShowContainer
        user={user}
        academicPeriodOptions={academicPeriodOptions}
        defaultAcademicPeriodId={defaultAcademicPeriodId}
        publicRepositories={publicRepositories}
        privateRepositories={privateRepositories}
      />
    </>
  );
};

export default UsersShowPage;
