import type { PaginationState, Updater } from '@tanstack/react-table';
import { useEffect, useState } from 'react';
import { DataTable } from '@/shared/components/dataTable';
import { resolveUpdater } from '@/shared/lib';
import { visitAcademicPeriodsIndex } from '../../api/visitAcademicPeriodsIndex';
import { createAcademicPeriodsColumns } from '../../columns';
import type { PaginatedAcademicPeriods } from '../../types';

type AcademicPeriodsTableProps = {
  academicPeriods: PaginatedAcademicPeriods;
};

export const AcademicPeriodsTable = ({
  academicPeriods,
}: AcademicPeriodsTableProps) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: Math.max(0, academicPeriods.current_page - 1),
    pageSize: academicPeriods.per_page,
  });

  useEffect(() => {
    setPagination({
      pageIndex: Math.max(0, academicPeriods.current_page - 1),
      pageSize: academicPeriods.per_page,
    });
  }, [academicPeriods.current_page, academicPeriods.per_page]);

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const nextPagination = resolveUpdater(updater, pagination);
    setPagination(nextPagination);

    visitAcademicPeriodsIndex({
      page: nextPagination.pageIndex + 1,
    });
  };

  const columns = createAcademicPeriodsColumns();

  return (
    <DataTable
      columns={columns}
      data={academicPeriods.data}
      emptyText="No hay periodos escolares para mostrar."
      pagination={{
        pageSizeOptions: [academicPeriods.per_page],
        hideOnSinglePage: false,
      }}
      tableOptions={{
        getRowId: (row) => String(row.id),
        manualPagination: true,
        manualSorting: true,
        pageCount: academicPeriods.last_page,
        rowCount: academicPeriods.total,
        state: {
          pagination,
        },
        onPaginationChange: handlePaginationChange,
      }}
    />
  );
};
