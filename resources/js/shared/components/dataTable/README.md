# DataTable

Reusable table built on TanStack Table for rendering, sorting, filtering,
grouping, row selection, and paginating client-side data.

## When to use it

Use `DataTable` when the component receives the complete dataset to process
locally.

## Basic usage

```tsx
import {
  DataTable,
  createDataTableColumnHelper,
} from '@/shared/components/dataTable';

type User = {
  id: string;
  name: string;
  region: string;
};

const columnHelper = createDataTableColumnHelper<User>();

const columns = columnHelper.columns([
  columnHelper.accessor('name', {
    header: 'Name',
    enableSorting: true,
  }),
  columnHelper.accessor('region', {
    header: 'Region',
  }),
]);

type UsersTableProps = {
  users: User[];
  loading?: boolean;
};

export const UsersTable = ({ users, loading = false }: UsersTableProps) => (
  <DataTable<User>
    columns={columns}
    data={users}
    loading={loading}
    emptyText="No users found"
    tableOptions={{ getRowId: (row) => row.id }}
  />
);
```

## Props

| Prop                 | Description                                                                     |
| -------------------- | ------------------------------------------------------------------------------- |
| `columns`            | TanStack Table column definitions.                                              |
| `data`               | Records processed by the table.                                                 |
| `loading`            | Displays skeleton rows while data is loading.                                   |
| `emptyText`          | Message displayed when there are no rows.                                       |
| `pagination`         | Configures page sizes and visibility, or accepts `false` to hide it.            |
| `toolbar`            | Render prop that receives the table instance.                                   |
| `renderSubComponent` | Optional content rendered below an expanded row.                                |
| `tableOptions`       | Additional TanStack Table v9 options, except `columns`, `data`, and `features`. |

Pagination uses page sizes of `10`, `20`, and `50` by default and is hidden
when there is only one page.

## Row selection

`DataTable` enables TanStack Table's `rowSelectionFeature`. Add
`createSelectColumn()` for checkbox UI, pass a stable `getRowId`, and own
selection state when you need the selected ids outside the table.

```tsx
import { useState } from 'react';
import type { RowSelectionState } from '@tanstack/react-table';
import {
  DataTable,
  createDataTableColumnHelper,
  createSelectColumn,
} from '@/shared/components/dataTable';

const columnHelper = createDataTableColumnHelper<User>();

const columns = columnHelper.columns([
  createSelectColumn<User>(),
  columnHelper.accessor('name', {
    header: 'Name',
  }),
]);

const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

<DataTable<User>
  columns={columns}
  data={users}
  tableOptions={{
    getRowId: (row) => row.id,
    enableRowSelection: true,
    // Optional: enableRowSelection: (row) => row.original.active,
    // Optional: enableMultiRowSelection: false, // radio-style single select
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
  }}
  toolbar={(table) => {
    const selected = table.getSelectedRowModel().rows;
    return <span>{selected.length} selected</span>;
  }}
/>;
```

Notes:

- Prefer `getRowId` with a business id (uuid/id). Index-based ids break across
  sorting, filtering, and pagination.
- With pagination, `createSelectColumn()` defaults to page-scoped select-all
  (`selectAll: 'page'`). Pass `selectAll: 'all'` for every loaded row.
- Read selection with `table.state.rowSelection` or
  `table.getSelectedRowModel().rows`. With `manualPagination`, selected rows
  outside the current `data` stay in state but are not in the row model.
- Shift-click range selection works through the checkbox handlers.

## Expanding detail panels

Use row expanding to render custom detail content below a row.

```tsx
import {
  DataTable,
  createDataTableColumnHelper,
  createExpandColumn,
} from '@/shared/components/dataTable';

const columnHelper = createDataTableColumnHelper<User>();

const columns = columnHelper.columns([
  createExpandColumn<User>(),
  columnHelper.accessor('name', {
    header: 'Name',
  }),
  columnHelper.accessor('region', {
    header: 'Region',
  }),
]);

<DataTable<User>
  columns={columns}
  data={users}
  renderSubComponent={({ row }) => (
    <div className="bg-gray-50 p-4">
      <UserDetails user={row.original} />
    </div>
  )}
  tableOptions={{
    getRowId: (row) => row.id,
    getRowCanExpand: () => true,
    paginateExpandedRows: false,
  }}
/>;
```

Notes:

- Pass `renderSubComponent` at the table level; it receives the expanded `row`.
- Use `tableOptions.state.expanded` and `tableOptions.onExpandedChange` for controlled state.
- If expansion is handled by the backend, set `tableOptions.manualExpanding = true`.

## Column filters

Filters are configured through `column.meta.filter`. The column `id` must be
stable because it identifies the value in `columnFilters`.

### List

```tsx
const regionColumn = columnHelper.accessor('region', {
  id: 'region',
  header: 'Region',
  enableColumnFilter: true,
  filterFn: (row, _columnId, values: string[]) =>
    values.includes(row.original.region),
  meta: {
    filter: {
      items: [
        { text: 'North', value: 'north' },
        { text: 'South', value: 'south' },
      ],
      multiple: true,
    },
  },
});
```

### Tree

Use `mode: "tree"` and add nested options through `children`.

```tsx
meta: {
  filter: {
    mode: "tree",
    multiple: true,
    treeDefaultExpanded: true,
    items: [
      {
        text: "In progress",
        value: "in-progress",
        children: [
          { text: "Documents", value: "documents" },
          { text: "Validation", value: "validation" },
        ],
      },
    ],
  },
}
```

### Search and options

When `search` and `items` are combined, the filter value has the shape
`{ search: string, values: string[] }`.

```tsx
meta: {
  filter: {
    search: {
      placeholder: "Search clients...",
      ariaLabel: "Search clients",
      clearAriaLabel: "Clear client search",
    },
    label: "Person type",
    items: [
      { text: "Individual", value: "FISICA" },
      { text: "Legal entity", value: "MORAL" },
    ],
    multiple: false,
  },
}
```

### Date

Use `mode: "date"` (or provide `date`) for a shared calendar filter. The column
filter value shape is `{ preset, from, to }` (`yyyy-MM-dd` for dates). Map it to
your API params in the feature table.

```tsx
meta: {
  filter: {
    mode: "date",
    date: {
      presets: [
        { value: "today", label: "Hoy" },
        { value: "week", label: "Esta Semana" },
        { value: "month", label: "Este mes" },
        { value: "year", label: "Este año" },
      ],
      modes: ["single", "range"],
      defaultMode: "single",
      numberOfMonths: 1,
      disabledDates: {
        future: true, // after today
        // past: true,
        // before: "2024-01-01",
        // after: "2025-12-31",
        // dates: ["2024-12-25", new Date(2024, 0, 1)],
        // range: { from: "2024-06-01", to: "2024-06-15" },
        // daysOfWeek: [0, 6], // Sunday & Saturday
        // match: (date) => date.getDate() === 13,
      },
    },
  },
}
```

Omit `presets` for calendar-only. Pass `modes: ["range"]` for range-only.
Labels are overridable through `date.labels`.

The calendar expands inside the filter menu. Selecting a preset clears the
calendar draft and picking a date/range clears the preset. Apply with
**Aplicar**.

`disabledDates` greys out unselectable days. Supported keys: `future`, `past`,
`before`, `after`, `dates`, `range`, `daysOfWeek`, `match`. Multiple rules are
combined.

### Custom content

`dropdown` receives the table, column, and helpers for reading or updating the
selected values. `active` controls when the filter icon is highlighted.

```tsx
meta: {
  filter: {
    dropdown: ({ selectedValues, setFilterValue }) => (
      <CustomFilter
        values={selectedValues}
        onChange={setFilterValue}
      />
    ),
    active: ({ selectedValues }) => selectedValues.length > 0,
  },
}
```

## Global search

Render `DataTableGlobalSearch` from `toolbar`. Its state can be internal or
controlled through `tableOptions.state.globalFilter`.

```tsx
import {
  DataTable,
  DataTableGlobalSearch,
} from '@/shared/components/dataTable';

<DataTable
  columns={columns}
  data={users}
  toolbar={(table) => (
    <DataTableGlobalSearch table={table} placeholder="Search users..." />
  )}
/>;
```

## Cell and group customization

`column.meta` accepts:

- `headerClassName`: classes applied to the header.
- `cellClassName`: classes applied to cells.
- `renderGroupHeader`: content rendered for a grouped row.

Configure all other capabilities through the TanStack Table API in `columns`
and `tableOptions`.

## TanStack Table v9 notes

- `DataTable` uses `useTable` with an explicit `features` object (including
  `rowSelectionFeature`).
- Exported `DataTableFeatures` is the feature type for advanced integrations.
- Use `createDataTableColumnHelper()` to keep column definitions fully typed.
- Selection APIs require the feature to be registered; without it, helpers like
  `getToggleSelectedHandler` are unavailable.
