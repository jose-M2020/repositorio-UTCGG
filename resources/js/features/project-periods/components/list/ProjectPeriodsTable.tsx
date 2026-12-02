import type { PaginationState, Updater } from '@tanstack/react-table';
import { useEffect, useState } from 'react';
import { DataTable } from '@/shared/components/dataTable';
import { resolveUpdater } from '@/shared/lib';
import { visitProjectPeriodsIndex } from '../../api/visitProjectPeriodsIndex';
import { createProjectPeriodsColumns } from '../../columns/projectPeriods';
import type { PaginatedProjectPeriods } from '../../types';

type ProjectPeriodsTableProps = {
  periods: PaginatedProjectPeriods;
};

export const ProjectPeriodsTable = ({ periods }: ProjectPeriodsTableProps) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: Math.max(0, periods.current_page - 1),
    pageSize: periods.per_page,
  });

  useEffect(() => {
    setPagination({
      pageIndex: Math.max(0, periods.current_page - 1),
      pageSize: periods.per_page,
    });
  }, [periods.current_page, periods.per_page]);

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const nextPagination = resolveUpdater(updater, pagination);
    setPagination(nextPagination);

    visitProjectPeriodsIndex({
      page: nextPagination.pageIndex + 1,
    });
  };

  const columns = createProjectPeriodsColumns();

  return (
    <DataTable
      columns={columns}
      data={periods.data}
      emptyText="No hay periodos registrados."
      pagination={{
        pageSizeOptions: [periods.per_page],
        hideOnSinglePage: false,
      }}
      tableOptions={{
        getRowId: (row) => String(row.id),
        manualPagination: true,
        manualSorting: true,
        pageCount: periods.last_page,
        rowCount: periods.total,
        state: {
          pagination,
        },
        onPaginationChange: handlePaginationChange,
      }}
    />
  );
};
