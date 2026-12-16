import { Fragment } from 'react';
import { Link } from '@inertiajs/react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/components/ui/breadcrumb';
import type { PageBreadcrumbItem } from './types';

type PageBreadcrumbsProps = {
  items: PageBreadcrumbItem[];
};

export const PageBreadcrumbs = ({ items }: PageBreadcrumbsProps) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="max-w-48 truncate sm:max-w-xs">
                    {item.label}
                  </BreadcrumbPage>
                ) : item.href ? (
                  <BreadcrumbLink
                    render={<Link href={item.href} />}
                    className="max-w-40 truncate sm:max-w-56"
                  >
                    {item.label}
                  </BreadcrumbLink>
                ) : (
                  <span className="max-w-40 truncate text-muted-foreground sm:max-w-56">
                    {item.label}
                  </span>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
