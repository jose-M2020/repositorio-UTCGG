import { Link } from '@inertiajs/react';
import {
  CalendarRange,
  FolderKanban,
  Globe,
  GraduationCap,
  Lock,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { showByUser } from '@/actions/App/Http/Controllers/RepositoryController';
import { Badge } from '@/shared/components/ui';
import type { RepositoryListRow } from '../../types/api';
import { FeaturedStar } from '../FeaturedStar';
import { formatDate } from '../manage/format';

type RepositoryListItemProps = {
  repository: RepositoryListRow;
};

type Fact = {
  key: string;
  label: string;
  icon: LucideIcon;
  value: string | null;
};

const teamText = ({ lead, students_count: count }: RepositoryListRow) => {
  if (count === 0) {
    return 'Sin alumnos';
  }

  if (!lead) {
    return count === 1 ? '1 alumno' : `${count} alumnos`;
  }

  return count > 1 ? `${lead} y ${count - 1} más` : lead;
};

const factsFor = (repository: RepositoryListRow): Fact[] => [
  {
    key: 'career',
    label: 'Carrera',
    icon: GraduationCap,
    value: repository.career,
  },
  {
    key: 'team',
    label: 'Equipo',
    icon: Users,
    value: teamText(repository),
  },
  {
    key: 'advisor',
    label: 'Asesor académico',
    icon: UserCheck,
    value: repository.advisor,
  },
  {
    key: 'period',
    label: 'Periodo escolar',
    icon: CalendarRange,
    value: repository.academic_period,
  },
];

export const RepositoryListItem = ({ repository }: RepositoryListItemProps) => {
  const updatedAt = formatDate(repository.updated_at);
  const VisibilityIcon = repository.is_public ? Globe : Lock;

  return (
    <li className="group relative flex gap-4 p-4 transition-colors focus-within:bg-muted/40 hover:bg-muted/40 sm:p-5">
      <div className="hidden aspect-video w-36 shrink-0 self-start overflow-hidden rounded-lg border border-border bg-accent/25 sm:block">
        {repository.cover_url ? (
          <img
            src={repository.cover_url}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-primary">
            <FolderKanban className="size-6" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h2 className="min-w-0 text-base font-semibold text-pretty text-foreground group-hover:text-primary">
            {/* The link covers the whole row, so there is one target per project. */}
            <Link
              href={showByUser.url(repository.slug)}
              className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
            >
              {repository.title}
            </Link>
            {repository.is_featured ? (
              <>
                {' '}
                <FeaturedStar
                  featured
                  className="inline-block size-4 align-[-0.125em]"
                />
                <span className="sr-only">Destacado</span>
              </>
            ) : null}
          </h2>
          {updatedAt ? (
            <p className="shrink-0 text-xs text-muted-foreground tabular-nums sm:pt-1">
              Actualizado {updatedAt}
            </p>
          ) : null}
        </div>

        <ul className="flex flex-wrap gap-1.5">
          {repository.project_type ? (
            <li className="max-w-full">
              <Badge
                variant="outline"
                className="max-w-full border-accent bg-accent/30 text-accent-foreground"
              >
                <span className="truncate">{repository.project_type}</span>
              </Badge>
            </li>
          ) : null}
          <li>
            <Badge variant="outline">
              <VisibilityIcon aria-hidden="true" />
              {repository.is_public ? 'Público' : 'Privado'}
            </Badge>
          </li>
          {repository.needs_advisor ? (
            <li>
              <Badge variant="destructive">Sin asesor académico</Badge>
            </li>
          ) : null}
          {repository.business_advisor_unconfirmed ? (
            <li>
              <Badge variant="destructive">
                Asesor empresarial sin confirmar
              </Badge>
            </li>
          ) : null}
        </ul>

        {repository.description ? (
          <p className="line-clamp-2 max-w-prose text-sm text-muted-foreground">
            {repository.description}
          </p>
        ) : null}

        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {factsFor(repository).map(({ key, label, icon: Icon, value }) =>
            value ? (
              <div key={key} className="flex max-w-full min-w-0 items-center gap-1.5">
                <dt>
                  <Icon className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">{label}</span>
                </dt>
                <dd className="truncate">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>
    </li>
  );
};
