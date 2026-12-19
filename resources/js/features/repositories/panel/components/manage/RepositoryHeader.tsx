import { Link } from '@inertiajs/react';
import { ExternalLink, Pencil } from 'lucide-react';
import { show } from '@/actions/App/Http/Controllers/RepositoryController';
import { Badge, Button, Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui';
import type { Repository } from '../../../shared/types';
import { presentText } from './format';

type RepositoryHeaderProps = {
  repository: Repository;
  onEdit: () => void;
};

type HeaderBadge = {
  key: string;
  label: string;
  tooltip?: string;
};

const headerBadges = (repository: Repository): HeaderBadge[] => {
  const badges: HeaderBadge[] = [
    {
      key: 'visibility',
      label: repository.is_public ? 'Público' : 'Privado',
    },
  ];

  const projectType = presentText(repository.project_type_name);

  if (projectType) {
    badges.push({ key: 'type', label: projectType });
  }

  const career = presentText(repository.career_name);

  if (career) {
    badges.push({ key: 'career', label: career });
  }

  const academicPeriod = presentText(repository.academic_period?.name);

  if (academicPeriod) {
    badges.push({
      key: 'academic-period',
      label: academicPeriod,
      tooltip: presentText(repository.academic_period?.status_label) ?? undefined,
    });
  }

  if (repository.term_number) {
    badges.push({
      key: 'term',
      label: `Cuatrimestre ${repository.term_number}`,
    });
  }

  badges.push({
    key: 'plan',
    label: repository.in_plan ? 'Dentro del plan' : 'Fuera del plan',
  });

  return badges;
};

export const RepositoryHeader = ({ repository, onEdit }: RepositoryHeaderProps) => {
  const badges = headerBadges(repository);

  return (
    <header className="space-y-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Gestionar
      </p>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-balance text-foreground">
          {repository.title}
        </h1>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={onEdit}>
            <Pencil aria-hidden="true" />
            Editar datos
          </Button>
          {repository.is_public ? (
            <Button variant="outline" render={<Link href={show.url(repository.slug)} />}>
              <ExternalLink aria-hidden="true" />
              Ver página pública
            </Button>
          ) : null}
        </div>
      </div>
      <ul className="flex flex-wrap gap-2">
        {badges.map((badge) => {
          const chip = (
            <Badge key={badge.key} variant="outline" className="max-w-full">
              <span className="truncate">{badge.label}</span>
            </Badge>
          );

          if (!badge.tooltip) {
            return <li key={badge.key}>{chip}</li>;
          }

          return (
            <li key={badge.key}>
              <Tooltip>
                <TooltipTrigger render={<span className="inline-flex max-w-full" tabIndex={0} />}>
                  {chip}
                </TooltipTrigger>
                <TooltipContent>{badge.tooltip}</TooltipContent>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </header>
  );
};
