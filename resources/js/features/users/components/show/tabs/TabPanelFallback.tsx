import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { Skeleton } from '@/shared/components/ui';

export const TabPanelFallback = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Cargando sección">
    <Skeleton className="h-40 w-full rounded-xl" />
    <Skeleton className="h-48 w-full rounded-xl" />
  </div>
);

export const LazyTabPanel = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<TabPanelFallback />}>{children}</Suspense>
);
