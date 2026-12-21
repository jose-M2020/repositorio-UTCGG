import { Form } from '@inertiajs/react';
import { update } from '@/actions/App/Http/Controllers/RepositoryController';
import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui';
import { RepositoryFormFields } from '../../../../shared/components/RepositoryFormFields';
import type { Repository, RepositoryLookups } from '../../../../shared/types';
import type { ManageTab } from '../../../hooks/useManageTab';

type EditRepositorySheetProps = {
  repository: Repository;
  lookups: RepositoryLookups;
  returnTab: ManageTab;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const EditRepositorySheet = ({
  repository,
  lookups,
  returnTab,
  open,
  onOpenChange,
}: EditRepositorySheetProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 data-[side=right]:sm:max-w-xl">
        <SheetHeader className="px-6 pr-14">
          <SheetTitle>Editar datos</SheetTitle>
          <SheetDescription>
            Título, descripción, tipo, carrera y generación. La visibilidad se
            cambia en Configuración.
          </SheetDescription>
        </SheetHeader>

        <Form
          {...update.form(repository.slug)}
          className="flex min-h-0 flex-1 flex-col"
        >
          {({ errors, processing }) => (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-2">
                <input
                  type="hidden"
                  name="visibility"
                  value={repository.is_public ? 'public' : 'private'}
                />
                <input type="hidden" name="return_tab" value={returnTab} />
                <RepositoryFormFields
                  errors={errors}
                  defaults={repository}
                  lookups={lookups}
                  includeVisibility={false}
                />
              </div>
              <SheetFooter className="px-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={processing}>
                  {processing ? 'Guardando…' : 'Guardar'}
                </Button>
              </SheetFooter>
            </>
          )}
        </Form>
      </SheetContent>
    </Sheet>
  );
};
