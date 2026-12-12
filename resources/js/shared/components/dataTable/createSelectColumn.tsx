import type { ColumnDef, RowData } from '@tanstack/react-table';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { cn } from '@/shared/lib';
import type { DataTableFeatures } from './features';

type CreateSelectColumnOptions = {
  id?: string;
  size?: number;
  minSize?: number;
  maxSize?: number;
  headerClassName?: string;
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
  size = 40,
  minSize = 40,
  maxSize = 40,
  headerClassName,
  cellClassName,
  selectAll = 'page',
}: CreateSelectColumnOptions = {}): ColumnDef<
  DataTableFeatures,
  TData,
  unknown
> => ({
  id,
  size,
  minSize,
  maxSize,
  enableSorting: false,
  enableHiding: false,
  meta: {
    // Same padding on head/body so checkboxes share one vertical axis.
    // !px-2 beats table `[&:has([role=checkbox])]:pr-0` asymmetry.
    headerClassName: cn(
      'w-10 max-w-10 !px-2 py-2 align-middle',
      headerClassName,
    ),
    // Override DataTableBody `max-w-0 truncate`.
    cellClassName: cn(
      'w-10 max-w-10 overflow-visible !px-2 py-2 align-middle whitespace-normal',
      cellClassName,
    ),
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
      <div className="flex items-center justify-center">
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
      </div>
    );
  },
  cell: ({ row }) => {
    const isSelected =
      row.getIsSelected() ||
      (row.getCanSelectSubRows() && row.getIsAllSubRowsSelected());

    return (
      <div className="flex items-center justify-center">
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
      </div>
    );
  },
});
