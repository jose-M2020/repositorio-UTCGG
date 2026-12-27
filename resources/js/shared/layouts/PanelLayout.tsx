import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
  PageBreadcrumbs,
  type PageBreadcrumbItem,
} from '@/shared/components/page-breadcrumbs';
import { AppSidebar } from '@/shared/components/sidebar/AppSidebar';
import { AppTopbar } from '@/shared/components/sidebar/AppTopbar';
import {
  buildNavGroups,
  needsSidebar,
} from '@/shared/components/sidebar/nav-groups';
import { Separator } from '@/shared/components/ui/separator';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/shared/components/ui/sidebar';
import { TooltipProvider } from '@/shared/components/ui/tooltip';

type PanelLayoutProps = {
  children: ReactNode;
  breadcrumbs?: PageBreadcrumbItem[];
};

export const PanelLayout = ({
  children,
  breadcrumbs = [],
}: PanelLayoutProps) => {
  const { auth, sidebarOpen } = usePage().props;
  const navGroups = buildNavGroups(auth);

  if (!needsSidebar(navGroups)) {
    return (
      <TooltipProvider>
        <div className="flex min-h-svh flex-col bg-background">
          <AppTopbar links={navGroups.flatMap((group) => group.items)} />
          {breadcrumbs.length > 0 ? (
            <div className="border-b border-border bg-card">
              <div className="page-container py-2.5">
                <PageBreadcrumbs items={breadcrumbs} />
              </div>
            </div>
          ) : null}
          <div className="flex flex-1 flex-col">{children}</div>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={sidebarOpen ?? true}>
        <AppSidebar groups={navGroups} />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex min-w-0 flex-1 items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-vertical:h-4 data-vertical:self-auto"
              />
              {breadcrumbs.length > 0 ? (
                <PageBreadcrumbs items={breadcrumbs} />
              ) : null}
            </div>
          </header>
          <div className="flex flex-1 flex-col">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
};
