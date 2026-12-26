import { Form } from '@inertiajs/react';
import { useState } from 'react';
import { store as storeMember } from '@/actions/App/Http/Controllers/RepositoryMemberController';
import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { presentText } from '../format';
import {
  teamDrawerBodyClassName,
  teamDrawerClassName,
  teamDrawerFooterClassName,
} from '../../../constants/teamDrawer';
import { MAX_MEMBERS_PER_BATCH, StudentPicker } from './members/StudentPicker';

type AddMembersSheetProps = {
  repository: Repository;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const allowedCareers = (repository: Repository) =>
  [
    presentText(repository.career_name) ?? repository.career,
    ...(repository.additional_careers ?? []).map((career) => career.name),
  ].join(', ');

export const AddMembersSheet = ({
  repository,
  open,
  onOpenChange,
}: AddMembersSheetProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const close = () => {
    setSelectedIds([]);
    onOpenChange(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
    >
      <SheetContent className={teamDrawerClassName}>
        <Form
          {...storeMember.form(repository.slug)}
          className="flex h-full min-h-0 flex-col"
          onSuccess={close}
        >
          {({ errors, processing }) => (
            <>
              <SheetHeader className="px-6 pr-14">
                <SheetTitle>Agregar alumnos</SheetTitle>
                <SheetDescription>
                  {repository.has_open_team
                    ? 'Alumnos activos de cualquier carrera y generación que aún no están en el equipo.'
                    : `Alumnos de ${allowedCareers(repository)}, del mismo cuatrimestre y periodo, que aún no están en un proyecto. Para sumar otra carrera, agrégala en Configuración.`}
                </SheetDescription>
                <p className="text-xs font-medium text-primary tabular-nums">
                  {selectedIds.length} de {MAX_MEMBERS_PER_BATCH} seleccionados
                </p>
              </SheetHeader>

              <div className={teamDrawerBodyClassName}>
                {open ? (
                  <StudentPicker
                    repositorySlug={repository.slug}
                    selectedIds={selectedIds}
                    onSelectedChange={setSelectedIds}
                  />
                ) : null}
                {errors.user_ids ? (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.user_ids}
                  </p>
                ) : null}
              </div>

              <SheetFooter className={teamDrawerFooterClassName}>
                <Button type="button" variant="outline" onClick={close}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={processing || selectedIds.length === 0}
                >
                  {processing
                    ? 'Agregando…'
                    : selectedIds.length > 1
                      ? `Agregar ${selectedIds.length}`
                      : 'Agregar'}
                </Button>
              </SheetFooter>
            </>
          )}
        </Form>
      </SheetContent>
    </Sheet>
  );
};
