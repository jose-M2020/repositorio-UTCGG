import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui';
import type { PlanRequirementProgress } from '../../types/show';

const columnHelper = createDataTableColumnHelper<PlanRequirementProgress>();

export const createPlanRequirementsColumns = () => [
  columnHelper.accessor('term_number', {
    header: 'Cua.',
    size: 72,
    cell: ({ getValue }) => (
      <span className="tabular-nums">{getValue()}</span>
    ),
  }),
  columnHelper.accessor('project_type', {
    header: 'Tipo de proyecto',
    size: 220,
    cell: ({ getValue }) => getValue() ?? 'Proyecto',
  }),
  columnHelper.display({
    id: 'mandatory',
    header: 'Requisito',
    size: 120,
    cell: ({ row }) => (row.original.is_mandatory ? 'Obligatorio' : 'Opcional'),
  }),
  columnHelper.display({
    id: 'outside_plan',
    header: 'Plan',
    size: 120,
    cell: ({ row }) =>
      row.original.outside_plan ? (
        <Badge variant="outline">Fuera de plan</Badge>
      ) : (
        '—'
      ),
  }),
  columnHelper.accessor('state_label', {
    header: 'Estado',
    size: 120,
    cell: ({ getValue }) => <Badge variant="secondary">{getValue()}</Badge>,
  }),
];
