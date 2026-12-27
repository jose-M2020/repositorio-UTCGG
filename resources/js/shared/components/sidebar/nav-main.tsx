import { Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import {
  isNavLinkActive,
  type NavGroup,
} from '@/shared/components/sidebar/nav-groups';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/shared/components/ui/sidebar';

export const NavMain = ({ groups }: { groups: NavGroup[] }) => {
  const { url } = usePage();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  if (groups.length === 0) {
    return null;
  }

  return (
    <SidebarGroup>
      <SidebarMenu>
        {groups.map((group) => {
          const GroupIcon = group.icon;

          // Untitled groups are direct links, without a collapsible.
          if (!group.title || !GroupIcon) {
            return group.items.map((item) => {
              const ItemIcon = item.icon;

              return (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    render={<Link href={item.url} />}
                    tooltip={item.title}
                    isActive={isNavLinkActive(url, item)}
                    onClick={handleNavigate}
                    className="data-active:bg-sidebar-primary/15 data-active:font-medium data-active:text-sidebar-primary"
                  >
                    <ItemIcon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            });
          }

          const isGroupActive = group.items.some((item) =>
            isNavLinkActive(url, item),
          );

          return (
            <Collapsible
              key={group.id}
              defaultOpen
              className="group/collapsible"
              render={<SidebarMenuItem />}
            >
              <CollapsibleTrigger
                render={
                  <SidebarMenuButton
                    tooltip={group.title}
                    isActive={isGroupActive}
                  />
                }
              >
                <GroupIcon />
                <span>{group.title}</span>
                <ChevronRight className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;

                    return (
                      <SidebarMenuSubItem key={item.url}>
                        <SidebarMenuSubButton
                          render={<Link href={item.url} />}
                          isActive={isNavLinkActive(url, item)}
                          onClick={handleNavigate}
                          className="data-active:bg-sidebar-primary/15 data-active:font-medium data-active:text-sidebar-primary"
                        >
                          <ItemIcon />
                          <span>{item.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
};
