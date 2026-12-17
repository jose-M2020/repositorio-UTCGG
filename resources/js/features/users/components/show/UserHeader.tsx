import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
} from '@/shared/components/ui';
import {
  ACADEMIC_STATUS_LABELS,
  USER_TYPE,
  isAcademicStatus,
  type AcademicStatus,
} from '@/shared/types';
import type { UserAccountStatus } from '../../types';
import { AcademicStatusBadge } from '../list/AcademicStatusBadge';
import { UserStatusBadge } from '../list/UserStatusBadge';
import type { UserShowDetails } from '../../types/show';
import { formatUserName } from '../../utils/formatUserName';
import { ContactItem } from './ContactItem';
import { UserActionsMenu } from './UserActionsMenu';
import type { AcademicPeriodOption } from '../../types';

type UserHeaderProps = {
  user: UserShowDetails;
  academicPeriodOptions: AcademicPeriodOption[];
  defaultAcademicPeriodId: number | null;
  canEdit: boolean;
  onEdit: () => void;
};

const ACCOUNT_STATUS_BADGE_LABELS: Record<UserAccountStatus, string> = {
  active: 'Cuenta activa',
  inactive: 'Cuenta inactiva',
  pending_activation: 'Activación pendiente',
};

const academicBadgeLabel = (status: AcademicStatus): string =>
  status === 'active' ? 'Alumno activo' : ACADEMIC_STATUS_LABELS[status];

const initialsFor = (user: UserShowDetails): string => {
  const parts = [user.first_name, user.last_name].filter(Boolean);
  return parts
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
    .slice(0, 2);
};

export const UserHeader = ({
  user,
  academicPeriodOptions,
  defaultAcademicPeriodId,
  canEdit,
  onEdit,
}: UserHeaderProps) => {
  const profile = user.student_profile;
  const teacher = user.teacher_profile;
  const staff = user.staff_profile;
  const academicStatusRaw = profile?.academic_status;
  const resolvedAcademicStatus: AcademicStatus | null = isAcademicStatus(
    String(academicStatusRaw ?? ''),
  )
    ? (academicStatusRaw as AcademicStatus)
    : null;

  const subtitleParts: string[] = [];
  if (user.user_type === USER_TYPE.ACADEMIC && profile?.student_number) {
    subtitleParts.push(`Mat. ${profile.student_number}`);
  }
  if (user.user_type === USER_TYPE.WORKFORCE && teacher?.employee_number) {
    subtitleParts.push(`No. ${teacher.employee_number}`);
  }
  if (user.user_type === USER_TYPE.STAFF && staff?.employee_number) {
    subtitleParts.push(`No. ${staff.employee_number}`);
  }
  if (user.career_name || user.career) {
    subtitleParts.push(user.career_name ?? user.career ?? '');
  }
  if (user.user_type === USER_TYPE.STAFF && staff?.job_title) {
    subtitleParts.push(staff.job_title);
  }

  const planLabel = profile?.curriculum?.name;
  const termLabel =
    profile?.current_term != null
      ? profile.total_terms != null
        ? `Cuatrimestre ${profile.current_term} de ${profile.total_terms}`
        : `Cuatrimestre ${profile.current_term}`
      : null;

  return (
    <section
      aria-label="Identidad y contacto del usuario"
      className="flex flex-col gap-4"
    >
      {user.deleted_at ? (
        <div
          role="status"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Usuario eliminado ({user.deleted_at})
        </div>
      ) : null}

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="flex items-start gap-4">
          <Avatar className="size-14">
            {user.avatar_url ? (
              <AvatarImage src={user.avatar_url} alt="" />
            ) : null}
            <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
              {initialsFor(user)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-1.5">
            <h1 className="text-2xl font-semibold text-balance text-foreground">
              {formatUserName(user)}
            </h1>
            {subtitleParts.length > 0 ? (
              <p className="text-sm text-muted-foreground">
                {subtitleParts.join(' · ')}
              </p>
            ) : null}
            {planLabel ? (
              <p className="text-sm text-muted-foreground">{planLabel}</p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {resolvedAcademicStatus ? (
                <AcademicStatusBadge
                  status={resolvedAcademicStatus}
                  label={academicBadgeLabel(resolvedAcademicStatus)}
                />
              ) : null}
              <UserStatusBadge
                status={user.status}
                label={ACCOUNT_STATUS_BADGE_LABELS[user.status]}
              />
              {teacher ? (
                <Badge variant={teacher.can_be_advisor ? 'secondary' : 'outline'}>
                  {teacher.can_be_advisor ? 'Puede asesorar' : 'No puede asesorar'}
                </Badge>
              ) : null}
              {termLabel ? (
                <span className="text-sm font-medium tabular-nums text-foreground">
                  {termLabel}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {canEdit ? (
            <Button type="button" variant="outline" onClick={onEdit}>
              Editar
            </Button>
          ) : null}
          <UserActionsMenu
            user={user}
            academicPeriodOptions={academicPeriodOptions}
            defaultAcademicPeriodId={defaultAcademicPeriodId}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-border pt-4">
        <ContactItem type="email" value={user.email} emptyLabel="Sin correo" />
        <ContactItem
          type="phone"
          value={user.phone}
          emptyLabel="Sin teléfono"
        />
      </div>
    </section>
  );
};
