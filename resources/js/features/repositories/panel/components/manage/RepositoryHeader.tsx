import { Link } from '@inertiajs/react';
import { CalendarRange, ExternalLink, Globe, Layers, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from 'cn';
import { show } from '@/actions/App/Http/Controllers/RepositoryController';
import {
  Badge,
  Button,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui';
import type { ReadinessItem, Repository } from '../../../shared/types';
import { FeaturedStar } from '../FeaturedStar';
import { FeatureButton } from './FeatureButton';
import { presentText } from './format';

type RepositoryHeaderProps = {
  repository: Repository;
  readiness: ReadinessItem[];
};

type HeaderBadge = {
  key: string;
  label: string;
  icon?: ReactNode;
  tooltip?: string;
  highlight?: boolean;
};

const headerBadges = (repository: Repository): HeaderBadge[] => {
  const badges: HeaderBadge[] = [
    {
      key: 'visibility',
      label: repository.is_public ? 'Público' : 'Privado',
      icon: repository.is_public ? (
        <Globe aria-hidden="true" />
      ) : (
        <Lock aria-hidden="true" />
      ),
      highlight: repository.is_public,
    },
  ];

  // Whoever can feature it already sees the state on the button.
  if (repository.is_featured && !repository.can_feature) {
    badges.push({
      key: 'featured',
      label: 'Destacado',
      icon: <FeaturedStar featured />,
      tooltip: 'Destacado para la página de inicio',
    });
  }

  const projectType = presentText(repository.project_type_name);

  if (projectType) {
    badges.push({
      key: 'type',
      label: projectType,
      icon: <Layers aria-hidden="true" />,
    });
  }

  const academicPeriod = presentText(repository.academic_period?.name);

  if (academicPeriod) {
    badges.push({
      key: 'academic-period',
      label: academicPeriod,
      icon: <CalendarRange aria-hidden="true" />,
      tooltip:
        presentText(repository.academic_period?.status_label) ?? undefined,
    });
  }

  return badges;
};

const ReadinessPill = ({ items }: { items: ReadinessItem[] }) => {
  if (items.length === 0) {
    return null;
  }

  const done = items.filter((item) => item.done).length;
  const requiredPending = items.some((item) => item.required && !item.done);

  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1.5 rounded-4xl px-2 text-xs font-medium tabular-nums',
        requiredPending
          ? 'bg-destructive/10 text-destructive'
          : 'bg-accent/40 text-accent-foreground',
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          requiredPending ? 'bg-destructive' : 'bg-primary',
        )}
        aria-hidden="true"
      />
      {done}/{items.length} listo
    </span>
  );
};

export const RepositoryHeader = ({
  repository,
  readiness,
}: RepositoryHeaderProps) => {
  const badges = headerBadges(repository);
  const career = presentText(repository.career_name);

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium tracking-wide text-primary uppercase">
            {repository.can_manage
              ? 'Gestionar proyecto'
              : 'Consultar proyecto'}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-balance text-foreground">
            {repository.title}
          </h1>
          {career ? (
            <p className="text-sm text-muted-foreground">{career}</p>
          ) : null}
        </div>
        {repository.is_public ? (
          <div className="flex flex-wrap gap-2">
            {repository.can_feature ? (
              <FeatureButton repository={repository} />
            ) : null}
            <Button
              variant="outline"
              render={<Link href={show.url(repository.slug)} />}
            >
              <ExternalLink aria-hidden="true" />
              Ver página pública
            </Button>
          </div>
        ) : null}
      </div>
      <ul className="flex flex-wrap items-center gap-2">
        {badges.map((badge) => {
          const chip = (
            <Badge
              variant="outline"
              className={cn(
                'max-w-full',
                badge.highlight &&
                  'border-accent bg-accent/30 text-accent-foreground',
              )}
            >
              {badge.icon}
              <span className="truncate">{badge.label}</span>
            </Badge>
          );

          if (!badge.tooltip) {
            return <li key={badge.key}>{chip}</li>;
          }

          return (
            <li key={badge.key}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span className="inline-flex max-w-full" tabIndex={0} />
                  }
                >
                  {chip}
                </TooltipTrigger>
                <TooltipContent>{badge.tooltip}</TooltipContent>
              </Tooltip>
            </li>
          );
        })}
        <li>
          <ReadinessPill items={readiness} />
        </li>
      </ul>
    </header>
  );
};
