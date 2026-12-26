import { Briefcase, GraduationCap, UserCheck, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from 'cn';
import type { Repository } from '../../../../shared/types';
import { presentText } from '../format';

type TeamSummaryProps = {
  repository: Repository;
};

type Tile = {
  key: string;
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
  tone?: 'default' | 'warning';
};

const tilesFor = (repository: Repository): Tile[] => {
  const primary = repository.active_advisor;
  const coAdvisors = repository.active_co_advisors ?? [];
  const maxCo = repository.max_co_advisors ?? 2;
  const business = repository.business_advisor;
  const extraCareers = repository.additional_careers?.length ?? 0;
  const tiles: Tile[] = [];

  if (repository.requires_academic_advisor || primary) {
    tiles.push({
      key: 'primary',
      label: 'Asesor principal',
      value: primary
        ? (presentText(primary.name) ?? 'Asignado')
        : 'Sin asignar',
      hint: primary ? 'Docente responsable' : 'Requerido para este proyecto',
      icon: <GraduationCap className="size-4" aria-hidden="true" />,
      tone: primary ? 'default' : 'warning',
    });
    tiles.push({
      key: 'co',
      label: 'Co-asesores',
      value: `${coAdvisors.length} / ${maxCo}`,
      hint: 'Cupo máximo por proyecto',
      icon: <UserCheck className="size-4" aria-hidden="true" />,
    });
  }

  if (repository.requires_business_advisor || business) {
    tiles.push({
      key: 'business',
      label: 'Asesor empresarial',
      value: business
        ? (presentText(business.acceptance_status_label) ?? 'Asignado')
        : 'Pendiente',
      hint: business
        ? (presentText(business.full_name) ?? 'Contacto externo')
        : 'Recomendado para este proyecto',
      icon: <Briefcase className="size-4" aria-hidden="true" />,
      tone: business?.acceptance_status === 'confirmed' ? 'default' : 'warning',
    });
  }

  tiles.push({
    key: 'students',
    label: 'Alumnos',
    value: String(
      repository.users.filter((user) => !user.is_responsible).length,
    ),
    hint: repository.has_open_team
      ? 'De cualquier carrera'
      : extraCareers === 1
        ? '1 carrera adicional'
        : `${extraCareers} carreras adicionales`,
    icon: <Users className="size-4" aria-hidden="true" />,
  });

  return tiles;
};

export const TeamSummary = ({ repository }: TeamSummaryProps) => {
  const tiles = tilesFor(repository);

  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <li
          key={tile.key}
          className="min-w-0 space-y-1 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
        >
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                'inline-flex size-6 items-center justify-center rounded-md',
                tile.tone === 'warning'
                  ? 'bg-destructive/10 text-destructive'
                  : 'bg-accent/40 text-primary',
              )}
            >
              {tile.icon}
            </span>
            {tile.label}
          </p>
          <p className="truncate text-sm font-semibold text-foreground">
            {tile.value}
          </p>
          <p className="truncate text-xs text-muted-foreground">{tile.hint}</p>
        </li>
      ))}
    </ul>
  );
};
