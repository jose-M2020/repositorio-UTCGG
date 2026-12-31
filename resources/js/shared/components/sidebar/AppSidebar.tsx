import { Link, usePage } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { mine } from '@/actions/App/Http/Controllers/RepositoryController';
import type { NavGroup } from '@/shared/components/sidebar/nav-groups';
import { NavMain } from '@/shared/components/sidebar/nav-main';
import { NavUser } from '@/shared/components/sidebar/nav-user';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/shared/components/ui/sidebar';

type AppSidebarProps = ComponentProps<typeof Sidebar> & {
  groups: NavGroup[];
};

const SidebarBrand = () => {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          render={<Link href={mine.url()} />}
          tooltip="Repositorio digital"
          className="group-data-[collapsible=icon]:p-0!"
          aria-label="Inicio Repositorio digital"
        >
          <img
            src="/img/logo1.png"
            alt=""
            className="h-8 max-w-full object-contain object-left group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:object-cover"
          />
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const SidebarAtmosphere = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div className="absolute -top-16 -right-14 size-48 rounded-full bg-accent/70 blur-2xl" />
      <div className="absolute top-1/3 -left-20 size-56 rounded-full bg-primary/20 blur-3xl" />
    </div>
  );
};

export const AppSidebar = ({ groups, ...props }: AppSidebarProps) => {
  const { auth } = usePage().props;

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarAtmosphere />
      <SidebarHeader className="relative z-10 border-b border-sidebar-border/70">
        <SidebarBrand />
      </SidebarHeader>
      <SidebarContent className="relative z-10">
        <NavMain groups={groups} />
      </SidebarContent>
      <SidebarFooter className="relative z-10 border-t border-sidebar-border/70">
        <NavUser user={auth.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};
