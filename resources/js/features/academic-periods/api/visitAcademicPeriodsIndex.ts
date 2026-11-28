import { router } from '@inertiajs/react';
import { index } from '@/actions/App/Http/Controllers/AcademicPeriodController';

type VisitAcademicPeriodsIndexParams = {
  page?: number;
};

export const visitAcademicPeriodsIndex = (
  params: VisitAcademicPeriodsIndexParams = {},
) => {
  router.get(
    index.url({
      query: {
        ...(params.page ? { page: params.page } : {}),
      },
    }),
    {},
    {
      preserveState: true,
      preserveScroll: true,
      replace: true,
    },
  );
};
