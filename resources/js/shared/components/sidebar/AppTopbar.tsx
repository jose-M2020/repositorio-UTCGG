import { Link, usePage } from '@inertiajs/react';
import { Compass } from 'lucide-react';
import {
  index as publicRepositories,
  mine,
} from '@/actions/App/Http/Controllers/RepositoryController';
import { AppBrand } from '@/shared/components/AppBrand';
import {
  isNavLinkActive,
  type NavLink,
} from '@/shared/components/sidebar/nav-groups';
import {
  getUserInitials,
  UserMenuContent,
} from '@/shared/components/sidebar/user-menu';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { cn } from '@/shared/lib/cn';

/** Panel navigation for users with a single destination. */
export const AppTopbar = ({ links }: { links: NavLink[] }) => {
  const { url, props } = usePage();
  const { user } = props.auth;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
      <div className="page-container flex h-16 items-center gap-3 sm:gap-6">
        <AppBrand href={mine.url()} />
        <nav
          aria-label="Principal"
          className="flex min-w-0 flex-1 items-center gap-1"
        >
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = isNavLinkActive(url, link);

            return (
              <Button
                key={link.url}
                variant="ghost"
                nativeButton={false}
                render={
                  <Link
                    href={link.url}
                    aria-current={isActive ? 'page' : undefined}
                  />
                }
                className={cn(isActive && 'bg-muted text-primary')}
              >
                <Icon aria-hidden="true" />
                {link.title}
              </Button>
            );
          })}
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href={publicRepositories.url()} />}
            className="hidden sm:inline-flex"
          >
            <Compass aria-hidden="true" />
            Explorar repositorios
          </Button>
        </nav>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 rounded-full"
                aria-label="Menú de usuario"
              />
            }
          >
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/15 text-primary">
                {getUserInitials(user)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <UserMenuContent user={user} side="bottom" />
        </DropdownMenu>
      </div>
    </header>
  );
};
