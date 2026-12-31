import { Link } from '@inertiajs/react';
import {
  about,
  index as home,
} from '@/actions/App/Http/Controllers/HomeController';
import { index as repositories } from '@/actions/App/Http/Controllers/RepositoryController';
import { show as privacyNotice } from '@/routes/privacy-notice';

const links = [
  { href: home.url(), label: 'Inicio' },
  { href: repositories.url(), label: 'Proyectos' },
  { href: about.url(), label: 'Acerca de' },
  { href: privacyNotice.url(), label: 'Aviso de privacidad' },
];

export const PublicFooter = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-brand text-brand-foreground">
      <div className="page-container py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-2xl font-semibold tracking-tight">
              Repositorio digital
            </p>
            <p className="mt-2 max-w-md leading-relaxed">
              Integradoras, estadías y proyectos especiales de la universidad,
              en acceso abierto.
            </p>
          </div>

          <nav aria-label="Pie de página">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-10 border-t border-brand-foreground/20 pt-5 text-sm">
          © {year} Universidad
        </p>
      </div>
    </footer>
  );
};
