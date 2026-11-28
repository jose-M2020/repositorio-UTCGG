import { USER_TYPE } from '@/shared/types';
import { StudentAcademicSummary } from './StudentAcademicSummary';
import { UserStatusBadge } from './list/UserStatusBadge';
import type { UserDetails as UserDetailsType } from '../types';
import { formatUserName } from '../utils/formatUserName';

type UserDetailsProps = {
  user: UserDetailsType;
};

export const UserDetails = ({ user }: UserDetailsProps) => {
  return (
    <div>
    <dl className="grid gap-4 sm:grid-cols-2">
      <div>
        <dt className="text-sm text-slate-500">Nombre</dt>
        <dd className="font-medium">{formatUserName(user)}</dd>
      </div>
      <div>
        <dt className="text-sm text-slate-500">Correo</dt>
        <dd className="font-medium">{user.email}</dd>
      </div>
      <div>
        <dt className="text-sm text-slate-500">Carrera</dt>
        <dd className="font-medium">{user.career ?? '—'}</dd>
      </div>
      <div>
        <dt className="text-sm text-slate-500">Roles</dt>
        <dd className="font-medium">
          {user.roles.length > 0 ? user.roles.join(', ') : '—'}
        </dd>
      </div>
      <div>
        <dt className="text-sm text-slate-500">Estado</dt>
        <dd className="font-medium">
          <UserStatusBadge status={user.status} />
        </dd>
      </div>
      <div>
        <dt className="text-sm text-slate-500">Creado</dt>
        <dd className="font-medium">{user.created_at ?? '—'}</dd>
      </div>
    </dl>
      {user.user_type === USER_TYPE.ACADEMIC && user.student_profile ? (
        <StudentAcademicSummary profile={user.student_profile} />
      ) : null}
    </div>
  );
};
