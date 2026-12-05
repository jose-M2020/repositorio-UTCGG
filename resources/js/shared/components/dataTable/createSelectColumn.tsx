import type { ColumnDef, RowData } from '@tanstack/react-table';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { cn } from '@/shared/lib';
import type { DataTableFeatures } from './features';

type CreateSelectColumnOptions = {
  id?: string;
  size?: number;
  cellClassName?: string;
  /** Prefer page-scoped select-all with client pagination. */
  selectAll?: 'page' | 'all';
};

type SelectionToggleEvent = {
  target: { checked: boolean };
  nativeEvent?: Event;
  shiftKey?: boolean;
};

const toSelectionToggleEvent = (
  checked: boolean,
  eventDetails: { event: Event },
): SelectionToggleEvent => {
  const nativeEvent = eventDetails.event;
  const shiftKey =
    'shiftKey' in nativeEvent
      ? Boolean((nativeEvent as MouseEvent | KeyboardEvent).shiftKey)
      : false;

  return {
    target: { checked },
    nativeEvent,
    shiftKey,
  };
};

export const createSelectColumn = <TData extends RowData>({
  id = 'select',
  size = 44,
  cellClassName,
  selectAll = 'page',
}: CreateSelectColumnOptions = {}): ColumnDef<
  DataTableFeatures,
  TData,
  unknown
> => ({
  id,
  size,
  enableSorting: false,
  enableHiding: false,
  meta: {
    headerClassName: 'w-11',
    cellClassName: cn('w-11 p-1 text-center', cellClassName),
  },
  header: ({ table }) => {
    const isAllSelected =
      selectAll === 'all'
        ? table.getIsAllRowsSelected()
        : table.getIsAllPageRowsSelected();
    const isSomeSelected =
      selectAll === 'all'
        ? table.getIsSomeRowsSelected()
        : table.getIsSomePageRowsSelected();
    const toggleHandler =
      selectAll === 'all'
        ? table.getToggleAllRowsSelectedHandler()
        : table.getToggleAllPageRowsSelectedHandler();

    return (
      <Checkbox
        checked={isAllSelected}
        indeterminate={isSomeSelected && !isAllSelected}
        onCheckedChange={(checked, eventDetails) => {
          toggleHandler(toSelectionToggleEvent(checked, eventDetails));
        }}
        aria-label={
          selectAll === 'all'
            ? 'Seleccionar todas las filas'
            : 'Seleccionar todas las filas de la página'
        }
      />
    );
  },
  cell: ({ row }) => {
    const isSelected =
      row.getIsSelected() ||
      (row.getCanSelectSubRows() && row.getIsAllSubRowsSelected());

    return (
      <Checkbox
        checked={isSelected}
        disabled={!row.getCanSelect()}
        indeterminate={row.getIsSomeSelected()}
        onCheckedChange={(checked, eventDetails) => {
          row.getToggleSelectedHandler()(
            toSelectionToggleEvent(checked, eventDetails),
          );
        }}
        aria-label="Seleccionar fila"
      />
    );
  },
});
