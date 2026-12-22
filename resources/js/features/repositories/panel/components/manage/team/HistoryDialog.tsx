import { History } from 'lucide-react';
import { DataTable, type DataTableProps } from '@/shared/components/dataTable';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui';

type HistoryDialogProps<T extends { id: number }> = {
  title: string;
  description: string;
  data: T[];
  columns: DataTableProps<T>['columns'];
};

/** "Historial (n)" button that opens the assignment history in a DataTable. */
export const HistoryDialog = <T extends { id: number }>({
  title,
  description,
  data,
  columns,
}: HistoryDialogProps<T>) => {
  if (data.length === 0) {
    return null;
  }

  return (
    <Dialog>
      <DialogTrigger
        render={<Button type="button" size="sm" variant="ghost" />}
      >
        <History aria-hidden="true" />
        Historial ({data.length})
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-auto">
          <DataTable<T>
            columns={columns}
            data={data}
            emptyText="Sin asignaciones registradas."
            tableOptions={{ getRowId: (row) => String(row.id) }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
