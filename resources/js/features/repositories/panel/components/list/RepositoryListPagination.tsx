import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/shared/components/ui';
import type { RepositoryListPage } from '../../types/api';

type PageButtonProps = {
  href: string | null;
  children: ReactNode;
};

const PageButton = ({ href, children }: PageButtonProps) =>
  href ? (
    <Button
      variant="outline"
      nativeButton={false}
      render={<Link href={href} />}
    >
      {children}
    </Button>
  ) : (
    <Button type="button" variant="outline" disabled>
      {children}
    </Button>
  );

type RepositoryListPaginationProps = {
  page: RepositoryListPage;
};

export const RepositoryListPagination = ({
  page,
}: RepositoryListPaginationProps) => {
  if (page.last_page <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Paginación de repositorios"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-muted-foreground tabular-nums">
        {page.from}–{page.to} de {page.total}
      </p>
      <div className="flex items-center gap-2">
        <PageButton href={page.prev_page_url}>
          <ChevronLeft aria-hidden="true" />
          Anterior
        </PageButton>
        <span className="text-sm text-muted-foreground tabular-nums">
          Página {page.current_page} de {page.last_page}
        </span>
        <PageButton href={page.next_page_url}>
          Siguiente
          <ChevronRight aria-hidden="true" />
        </PageButton>
      </div>
    </nav>
  );
};
