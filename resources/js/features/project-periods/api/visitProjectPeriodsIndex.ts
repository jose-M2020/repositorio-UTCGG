import { router } from '@inertiajs/react';
import { index } from '@/actions/App/Http/Controllers/ProjectPeriodController';

export type VisitProjectPeriodsIndexParams = {
  page: number;
};

export const visitProjectPeriodsIndex = (
  params: VisitProjectPeriodsIndexParams,
) => {
  router.get(
    index.url({
      query: {
        page: params.page > 1 ? params.page : undefined,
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
