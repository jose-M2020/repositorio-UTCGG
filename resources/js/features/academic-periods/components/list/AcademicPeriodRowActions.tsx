import { usePage } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { destroy } from '@/actions/App/Http/Controllers/AcademicPeriodController';
import { AUTH_ABILITIES } from '@/features/auth';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import { Button } from '@/shared/components/ui';
import { AcademicPeriodFormDialog } from '../form/AcademicPeriodFormDialog';
import { AcademicPeriodMarkCurrentButton } from './AcademicPeriodMarkCurrentButton';
import type { AcademicPeriodItem } from '../../types';

type AcademicPeriodRowActionsProps = {
  academicPeriod: AcademicPeriodItem;
};

export const AcademicPeriodRowActions = ({
  academicPeriod,
}: AcademicPeriodRowActionsProps) => {
  const { auth } = usePage().props;
  const canManage = auth.abilities[AUTH_ABILITIES.ACADEMIC_PERIODS_MANAGE];

  if (!canManage) {
    return null;
  }

  const label = academicPeriod.code;

  return (
    <div className="flex justify-end gap-1">
      {academicPeriod.status !== 'current' ? (
        <AcademicPeriodMarkCurrentButton academicPeriod={academicPeriod} />
      ) : null}

      <AcademicPeriodFormDialog
        mode="edit"
        academicPeriod={academicPeriod}
        trigger={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar ${label}`}
          />
        }
        triggerContent={<Pencil aria-hidden="true" />}
      />

      <ConfirmDeleteButton
        form={destroy.form(academicPeriod.id)}
        itemLabel={label}
      />
    </div>
  );
};
