import { useState } from 'react';
import { Form, usePage } from '@inertiajs/react';
import {
  ChevronDown,
  GraduationCap,
  KeyRound,
  PauseCircle,
  RotateCcw,
  UserMinus,
} from 'lucide-react';
import {
  drop,
  graduateStage,
  resume,
  temporaryLeave,
} from '@/actions/App/Http/Controllers/StudentLifecycleController';
import { AUTH_ABILITIES, type Auth } from '@/features/auth/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui';
import { USER_TYPE } from '@/shared/types';
import type { AcademicPeriodOption, UserListItem } from '../../types';
import type { UserShowDetails } from '../../types/show';
import { UserSendPasswordLinkDialog } from '../actions/UserSendPasswordLinkDialog';

type LifecycleAction = 'graduate' | 'temporary_leave' | 'drop' | 'resume';

type UserActionsMenuProps = {
  user: UserShowDetails;
  academicPeriodOptions: AcademicPeriodOption[];
  defaultAcademicPeriodId: number | null;
};

const ACTION_META: Record<
  LifecycleAction,
  { title: string; description: string }
> = {
  graduate: {
    title: 'Egresar etapa',
    description:
      'Marca la etapa actual como egresada. El cuatrimestre no avanza.',
  },
  temporary_leave: {
    title: 'Baja temporal',
    description: 'Congela el cuatrimestre actual hasta reanudar.',
  },
  drop: {
    title: 'Baja definitiva',
    description:
      'Da de baja definitiva al alumno. Esta acción es irreversible en el ciclo.',
  },
  resume: {
    title: 'Reanudar',
    description: 'Reactiva al alumno y recalcula su posición académica.',
  },
};

export const UserActionsMenu = ({
  user,
  academicPeriodOptions,
  defaultAcademicPeriodId,
}: UserActionsMenuProps) => {
  const { abilities } = usePage<{ auth: Auth }>().props.auth;
  const canLifecycle =
    abilities[AUTH_ABILITIES.STUDENTS_LIFECYCLE] ||
    abilities[AUTH_ABILITIES.STUDENTS_LIFECYCLE_ANY];
  const canPasswordLink = abilities[AUTH_ABILITIES.USERS_PASSWORD_LINK];

  const [lifecycleAction, setLifecycleAction] = useState<LifecycleAction | null>(
    null,
  );
  const [periodId, setPeriodId] = useState(
    defaultAcademicPeriodId ? String(defaultAcademicPeriodId) : '',
  );
  const [confirmDropOpen, setConfirmDropOpen] = useState(false);
  const [passwordLinkOpen, setPasswordLinkOpen] = useState(false);

  const academicStatus = user.student_profile?.academic_status;
  const isAcademic =
    user.user_type === USER_TYPE.ACADEMIC && !!user.student_profile;
  const hasPeriods = academicPeriodOptions.length > 0;

  const lifecycleItems: Array<{
    action: LifecycleAction;
    label: string;
    icon: typeof PauseCircle;
    destructive?: boolean;
  }> = [];

  if (isAcademic && canLifecycle && hasPeriods) {
    if (academicStatus === 'active') {
      lifecycleItems.push(
        { action: 'graduate', label: 'Egresar etapa', icon: GraduationCap },
        {
          action: 'temporary_leave',
          label: 'Baja temporal',
          icon: PauseCircle,
        },
        {
          action: 'drop',
          label: 'Baja definitiva',
          icon: UserMinus,
          destructive: true,
        },
      );
    }
    if (academicStatus === 'temporary_leave' || academicStatus === 'graduated') {
      lifecycleItems.push({
        action: 'resume',
        label: 'Reanudar',
        icon: RotateCcw,
      });
    }
  }

  const openLifecycle = (action: LifecycleAction) => {
    if (!periodId && academicPeriodOptions[0]) {
      setPeriodId(String(academicPeriodOptions[0].id));
    }
    if (action === 'drop') {
      setLifecycleAction(action);
      setConfirmDropOpen(true);
      return;
    }
    setLifecycleAction(action);
  };

  const formAction =
    lifecycleAction === 'graduate'
      ? graduateStage
      : lifecycleAction === 'temporary_leave'
        ? temporaryLeave
        : lifecycleAction === 'drop'
          ? drop
          : resume;

  const meta = lifecycleAction ? ACTION_META[lifecycleAction] : null;

  const passwordUser: UserListItem = {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    second_last_name: user.second_last_name,
    email: user.email,
    career: user.career,
    status: user.status,
    created_at: user.created_at ?? '',
    roles: user.roles.map((role) => ({
      id: 0,
      name: role.name,
      label: role.label,
    })),
  };

  const hasAnyAction = lifecycleItems.length > 0 || canPasswordLink;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button type="button" className="gap-1" />}
        >
          Acciones
          <ChevronDown className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {lifecycleItems.length > 0 ? (
            <DropdownMenuGroup>
              <DropdownMenuLabel>Ciclo académico</DropdownMenuLabel>
              {lifecycleItems.map((item) => (
                <DropdownMenuItem
                  key={item.action}
                  variant={item.destructive ? 'destructive' : undefined}
                  onClick={() => openLifecycle(item.action)}
                >
                  <item.icon className="size-4" aria-hidden />
                  {item.label}
                </DropdownMenuItem>
              ))}
              {canPasswordLink ? <DropdownMenuSeparator /> : null}
            </DropdownMenuGroup>
          ) : null}
          {canPasswordLink ? (
            <DropdownMenuItem onClick={() => setPasswordLinkOpen(true)}>
              <KeyRound className="size-4" aria-hidden />
              {user.status === 'pending_activation'
                ? 'Reenviar activación'
                : 'Restablecer contraseña'}
            </DropdownMenuItem>
          ) : null}
          {!hasAnyAction ? (
            <DropdownMenuItem disabled>Sin acciones disponibles</DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      {canPasswordLink ? (
        <UserSendPasswordLinkDialog
          user={passwordUser}
          open={passwordLinkOpen}
          onOpenChange={setPasswordLinkOpen}
        />
      ) : null}

      <Dialog
        open={lifecycleAction !== null && lifecycleAction !== 'drop'}
        onOpenChange={(open) => {
          if (!open) setLifecycleAction(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{meta?.title}</DialogTitle>
            <DialogDescription>{meta?.description}</DialogDescription>
          </DialogHeader>
          {lifecycleAction && lifecycleAction !== 'drop' ? (
            <Form
              {...formAction.form(user.id)}
              className="space-y-4"
              onSuccess={() => setLifecycleAction(null)}
            >
              <div className="space-y-2">
                <label
                  htmlFor="lifecycle-period"
                  className="text-sm font-medium text-foreground"
                >
                  Periodo de referencia
                </label>
                <Select
                  value={periodId}
                  onValueChange={(value) => setPeriodId(value ?? '')}
                >
                  <SelectTrigger id="lifecycle-period">
                    <SelectValue placeholder="Selecciona un periodo" />
                  </SelectTrigger>
                  <SelectContent>
                    {academicPeriodOptions.map((period) => (
                      <SelectItem key={period.id} value={String(period.id)}>
                        {period.code} — {period.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" name="academic_period_id" value={periodId} />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLifecycleAction(null)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={!periodId}>
                  Confirmar
                </Button>
              </DialogFooter>
            </Form>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDropOpen} onOpenChange={setConfirmDropOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Baja definitiva?</AlertDialogTitle>
            <AlertDialogDescription>
              {ACTION_META.drop.description} Selecciona el periodo de referencia.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Form
            {...drop.form(user.id)}
            className="space-y-4"
            onSuccess={() => {
              setConfirmDropOpen(false);
              setLifecycleAction(null);
            }}
          >
            <div className="space-y-2">
              <label
                htmlFor="drop-period"
                className="text-sm font-medium text-foreground"
              >
                Periodo de referencia
              </label>
              <Select
                value={periodId}
                onValueChange={(value) => setPeriodId(value ?? '')}
              >
                <SelectTrigger id="drop-period">
                  <SelectValue placeholder="Selecciona un periodo" />
                </SelectTrigger>
                <SelectContent>
                  {academicPeriodOptions.map((period) => (
                    <SelectItem key={period.id} value={String(period.id)}>
                      {period.code} — {period.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input type="hidden" name="academic_period_id" value={periodId} />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel type="button">Cancelar</AlertDialogCancel>
              <AlertDialogAction
                type="submit"
                disabled={!periodId}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Confirmar baja
              </AlertDialogAction>
            </AlertDialogFooter>
          </Form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
