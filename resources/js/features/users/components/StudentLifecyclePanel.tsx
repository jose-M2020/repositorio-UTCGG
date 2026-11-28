import { Form, usePage } from '@inertiajs/react';
import {
  drop,
  graduateStage,
  resume,
  temporaryLeave,
} from '@/actions/App/Http/Controllers/StudentLifecycleController';
import { AUTH_ABILITIES, type Auth } from '@/features/auth/types';
import { Button } from '@/shared/components/ui';
import type { AcademicPeriodOption } from '../types';

type StudentLifecyclePanelProps = {
  userId: number;
  academicStatus: string;
  academicPeriodOptions: AcademicPeriodOption[];
  defaultAcademicPeriodId: number | null;
};

export const StudentLifecyclePanel = ({
  userId,
  academicStatus,
  academicPeriodOptions,
  defaultAcademicPeriodId,
}: StudentLifecyclePanelProps) => {
  const { abilities } = usePage<{ auth: Auth }>().props.auth;

  const canManage =
    abilities[AUTH_ABILITIES.STUDENTS_LIFECYCLE] ||
    abilities[AUTH_ABILITIES.STUDENTS_LIFECYCLE_ANY];

  if (!canManage) {
    return null;
  }

  const periodDefault = defaultAcademicPeriodId
    ? String(defaultAcademicPeriodId)
    : academicPeriodOptions[0]
      ? String(academicPeriodOptions[0].id)
      : '';

  if (periodDefault === '') {
    return (
      <section className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
        No hay periodos escolares configurados para registrar acciones de ciclo de vida.
      </section>
    );
  }

  const selectedPeriod = academicPeriodOptions.find(
    (period) => String(period.id) === periodDefault,
  );

  const actionRow = (
    label: string,
    action: ReturnType<typeof graduateStage.form>,
    variant: 'default' | 'destructive' | 'outline' = 'outline',
  ) => (
    <Form key={label} {...action.form(userId)} className="inline-flex">
      <input type="hidden" name="academic_period_id" value={periodDefault} />
      <Button type="submit" variant={variant} size="sm">
        {label}
      </Button>
    </Form>
  );

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-6">
      <div>
        <h2 className="text-lg font-semibold text-secondary">Ciclo de vida académico</h2>
        <p className="text-sm text-muted-foreground">
          Periodo de referencia:{' '}
          <span className="font-medium text-foreground">
            {selectedPeriod ? `${selectedPeriod.code} — ${selectedPeriod.name}` : periodDefault}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {academicStatus === 'active' ? (
          <>
            {actionRow('Egresar etapa', graduateStage, 'default')}
            {actionRow('Baja temporal', temporaryLeave)}
            {actionRow('Baja definitiva', drop, 'destructive')}
          </>
        ) : null}
        {academicStatus === 'temporary_leave' || academicStatus === 'graduated' ? (
          actionRow('Reanudar', resume, 'default')
        ) : null}
      </div>
    </section>
  );
};