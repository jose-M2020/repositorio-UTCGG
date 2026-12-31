import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/shared/lib/cn';

type SurfaceNavLinkProps = {
  href: string;
  children: string;
  onNavigate?: () => void;
};

export const SurfaceNavLink = ({
  href,
  children,
  onNavigate,
}: SurfaceNavLinkProps) => {
  const { url } = usePage();
  const currentPath = url.split('?')[0] ?? url;
  const linkPath = href.split('?')[0] ?? href;
  const isActive =
    currentPath === linkPath ||
    (linkPath !== '/' && currentPath.startsWith(`${linkPath}/`));

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        'flex min-h-11 items-center rounded-md px-3 text-sm font-medium underline-offset-8 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring',
        isActive ? 'text-primary underline decoration-2' : 'text-foreground',
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      {children}
    </Link>
  );
};
