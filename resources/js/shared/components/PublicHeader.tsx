import { Link, usePage } from '@inertiajs/react';
import { LogIn, Menu, X } from 'lucide-react';
import { type KeyboardEvent, useRef, useState } from 'react';
import { create as login } from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import {
  about,
  index as home,
} from '@/actions/App/Http/Controllers/HomeController';
import {
  index as repositories,
  mine,
} from '@/actions/App/Http/Controllers/RepositoryController';
import { getUserInitials } from '@/shared/components/sidebar/user-menu';
import { Avatar, AvatarFallback, buttonVariants } from '@/shared/components/ui';
import { cn } from '@/shared/lib/cn';
import { AppBrand } from './AppBrand';
import { SurfaceNavLink } from './SurfaceNavLink';

const MOBILE_MENU_ID = 'public-mobile-menu';

// One link per page; the privacy notice lives in the footer.
const navLinks = [
  { href: home.url(), label: 'Inicio' },
  { href: repositories.url(), label: 'Proyectos' },
  { href: about.url(), label: 'Acerca de' },
];

export const PublicHeader = () => {
  const { auth } = usePage().props;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const handleToggleMenu = () => {
    setIsMenuOpen((isOpen) => !isOpen);
  };

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && isMenuOpen) {
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  };

  return (
    <header
      className="sticky top-0 z-30 border-b border-border bg-card"
      onKeyDown={handleKeyDown}
    >
      <div className="page-container flex h-16 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <AppBrand href={home.url()} />
          <span className="hidden border-l border-border pl-3 text-sm font-medium whitespace-nowrap text-foreground sm:block">
            Repositorio digital
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <nav
            className="hidden items-center gap-1 md:mr-2 md:flex"
            aria-label="Principal"
          >
            {navLinks.map((link) => (
              <SurfaceNavLink key={link.href} href={link.href}>
                {link.label}
              </SurfaceNavLink>
            ))}
          </nav>

          {auth.user ? (
            <Link
              href={mine.url()}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 gap-2 rounded-full pr-4 pl-1',
              )}
              onClick={handleCloseMenu}
            >
              <Avatar className="size-8" aria-hidden="true">
                <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                  {getUserInitials(auth.user)}
                </AvatarFallback>
              </Avatar>
              Mi panel
            </Link>
          ) : (
            <Link
              href={login.url()}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 gap-2 rounded-full border-primary bg-card px-4 text-primary hover:bg-primary hover:text-primary-foreground',
              )}
              onClick={handleCloseMenu}
            >
              <LogIn className="max-sm:hidden" aria-hidden="true" />
              Iniciar sesión
            </Link>
          )}

          <button
            ref={menuButtonRef}
            type="button"
            onClick={handleToggleMenu}
            className="inline-flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring md:hidden"
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMenuOpen}
            aria-controls={MOBILE_MENU_ID}
          >
            {isMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        id={MOBILE_MENU_ID}
        className={cn(
          'border-t border-border py-2 md:hidden',
          !isMenuOpen && 'hidden',
        )}
        aria-label="Principal móvil"
      >
        <div className="page-container">
          {navLinks.map((link) => (
            <SurfaceNavLink
              key={link.href}
              href={link.href}
              onNavigate={handleCloseMenu}
            >
              {link.label}
            </SurfaceNavLink>
          ))}
        </div>
      </nav>
    </header>
  );
};
