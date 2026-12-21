import { History } from 'lucide-react';
import { DataTable } from '@/shared/components/dataTable';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui';
import type { RepositoryAdvisorSummary } from '../../../../../shared/types';
import { createAdvisorHistoryColumns } from '../../../../columns/advisorHistory';

type AdvisorHistoryDialogProps = {
  history: RepositoryAdvisorSummary[];
};

export const AdvisorHistoryDialog = ({
  history,
}: AdvisorHistoryDialogProps) => {
  if (history.length === 0) {
    return null;
  }

  const columns = createAdvisorHistoryColumns();

  return (
    <Dialog>
      <DialogTrigger
        render={<Button type="button" size="sm" variant="ghost" />}
      >
        <History aria-hidden="true" />
        Historial ({history.length})
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Historial de asesores académicos</DialogTitle>
          <DialogDescription>
            Asignaciones del repositorio, incluidas las liberadas.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-auto">
          <DataTable<RepositoryAdvisorSummary>
            columns={columns}
            data={history}
            emptyText="Sin asignaciones registradas."
            tableOptions={{ getRowId: (row) => String(row.id) }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
