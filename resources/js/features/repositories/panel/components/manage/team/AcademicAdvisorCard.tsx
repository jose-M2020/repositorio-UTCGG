import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { MoreHorizontal, Plus } from 'lucide-react';
import { release } from '@/actions/App/Http/Controllers/RepositoryAdvisorController';
import { AUTH_ABILITIES } from '@/features/auth';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui';
import type {
  EligibleAdvisorOption,
  Repository,
  RepositoryAdvisorSummary,
} from '../../../../shared/types';
import { ConfirmSubmitDialog } from '../ConfirmSubmitButton';
import { formatDate, initialsFromName, presentText } from '../format';
import { createAdvisorHistoryColumns } from '../../../columns/advisorHistory';
import { HistoryDialog } from './HistoryDialog';
import {
  ASSIGN_ADVISOR_MODES,
  AssignAdvisorSheet,
  type AssignAdvisorMode,
} from './AssignAdvisorSheet';

type AcademicAdvisorCardProps = {
  repository: Repository;
  eligibleAdvisors: EligibleAdvisorOption[];
  sheetMode: AssignAdvisorMode | null;
  onSheetModeChange: (mode: AssignAdvisorMode | null) => void;
};

type AdvisorRowProps = {
  advisor: RepositoryAdvisorSummary;
  isPrimary: boolean;
  canRelease: boolean;
  canChange: boolean;
  onChange: () => void;
  onRelease: () => void;
};

const AdvisorRow = ({
  advisor,
  isPrimary,
  canRelease,
  canChange,
  onChange,
  onRelease,
}: AdvisorRowProps) => {
  const name = presentText(advisor.name) ?? 'Docente sin nombre';
  const reason = presentText(advisor.override_reason);
  const assigned = formatDate(advisor.assigned_at);
  const meta = [
    presentText(advisor.email),
    assigned ? `Asignado ${assigned}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const hasActions = canRelease || (isPrimary && canChange);

  return (
    <li className="flex items-center gap-3 py-3">
      <Avatar>
        <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          {isPrimary ? (
            <Badge>Principal</Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-accent bg-accent/40 text-accent-foreground"
            >
              Co-asesor
            </Badge>
          )}
          {reason ? (
            <Tooltip>
              <TooltipTrigger
                render={<span className="inline-flex" tabIndex={0} />}
              >
                <Badge variant="outline">Con excepción</Badge>
              </TooltipTrigger>
              <TooltipContent>{reason}</TooltipContent>
            </Tooltip>
          ) : null}
        </div>
        {meta ? (
          <p className="truncate text-xs text-muted-foreground">{meta}</p>
        ) : null}
      </div>
      {advisor.load != null && advisor.capacity != null ? (
        <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
          {advisor.load}/{advisor.capacity} proyectos
        </span>
      ) : null}
      {hasActions ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Acciones de ${name}`}
              />
            }
          >
            <MoreHorizontal aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {isPrimary && canChange ? (
              <DropdownMenuItem onClick={onChange}>
                Cambiar asesor principal
              </DropdownMenuItem>
            ) : null}
            {canRelease ? (
              <DropdownMenuItem variant="destructive" onClick={onRelease}>
                Liberar
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </li>
  );
};

export const AcademicAdvisorCard = ({
  repository,
  eligibleAdvisors,
  sheetMode,
  onSheetModeChange,
}: AcademicAdvisorCardProps) => {
  const { auth } = usePage().props;
  const [releaseTarget, setReleaseTarget] =
    useState<RepositoryAdvisorSummary | null>(null);
  const canAssign = Boolean(auth.abilities[AUTH_ABILITIES.ADVISORS_ASSIGN]);
  const canOverride = Boolean(
    auth.abilities[AUTH_ABILITIES.ADVISORS_OVERRIDE_CAPACITY],
  );
  const history = repository.advisor_history ?? [];
  const primary = repository.active_advisor ?? null;
  const coAdvisors = repository.active_co_advisors ?? [];
  const visible =
    repository.requires_academic_advisor ||
    primary !== null ||
    coAdvisors.length > 0 ||
    history.length > 0;

  if (!visible) {
    return null;
  }

  const maxCoAdvisors = repository.max_co_advisors ?? 2;
  const canOpenAssign = Boolean(repository.can_assign_advisors);
  const coLimitReached = coAdvisors.length >= maxCoAdvisors;
  const releaseName = presentText(releaseTarget?.name) ?? 'el docente';
  const summary = primary
    ? `1 principal · ${coAdvisors.length}/${maxCoAdvisors} co-asesores`
    : 'Sin asesor principal';

  const addButton = canOpenAssign ? (
    primary ? (
      <Tooltip>
        <TooltipTrigger
          render={
            <span className="inline-flex" tabIndex={coLimitReached ? 0 : -1} />
          }
        >
          <Button
            type="button"
            size="sm"
            disabled={coLimitReached}
            aria-label="Agregar co-asesores"
            onClick={() => onSheetModeChange(ASSIGN_ADVISOR_MODES.CO_ADVISOR)}
          >
            <Plus aria-hidden="true" />
            Co-asesor
          </Button>
        </TooltipTrigger>
        {coLimitReached ? (
          <TooltipContent>
            Ya tiene el máximo de {maxCoAdvisors} co-asesores.
          </TooltipContent>
        ) : null}
      </Tooltip>
    ) : (
      <Button
        type="button"
        size="sm"
        aria-label="Asignar asesor principal"
        onClick={() => onSheetModeChange(ASSIGN_ADVISOR_MODES.ASSIGN)}
      >
        <Plus aria-hidden="true" />
        Asignar
      </Button>
    )
  ) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asesores académicos</CardTitle>
        <CardDescription>{summary}</CardDescription>
        <CardAction className="flex flex-wrap items-center justify-end gap-1">
          <HistoryDialog
            title="Historial de asesores académicos"
            description="Asignaciones del repositorio, incluidas las liberadas."
            data={history}
            columns={createAdvisorHistoryColumns()}
          />
          {addButton}
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {!repository.project_period_id ? (
          <p className="text-sm text-muted-foreground">
            Repositorio sin periodo (legado). No se pueden asignar asesores.
          </p>
        ) : null}

        {repository.project_period_id &&
        !canOpenAssign &&
        canAssign &&
        !primary ? (
          <p className="text-sm text-muted-foreground">
            El periodo no está abierto. No se pueden asignar asesores.
          </p>
        ) : null}

        {primary || coAdvisors.length > 0 ? (
          <ul className="divide-y divide-border">
            {primary ? (
              <AdvisorRow
                advisor={primary}
                isPrimary
                canRelease={canAssign}
                canChange={canOpenAssign}
                onChange={() =>
                  onSheetModeChange(ASSIGN_ADVISOR_MODES.REASSIGN)
                }
                onRelease={() => setReleaseTarget(primary)}
              />
            ) : null}
            {coAdvisors.map((advisor) => (
              <AdvisorRow
                key={advisor.id}
                advisor={advisor}
                isPrimary={false}
                canRelease={canAssign}
                canChange={false}
                onChange={() => undefined}
                onRelease={() => setReleaseTarget(advisor)}
              />
            ))}
          </ul>
        ) : repository.project_period_id ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
            Aún no hay asesores asignados.
          </p>
        ) : null}
      </CardContent>

      <ConfirmSubmitDialog
        open={releaseTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setReleaseTarget(null);
          }
        }}
        form={release.form([repository.slug, releaseTarget?.id ?? 0])}
        title={`¿Liberar a ${releaseName}?`}
        description="La asignación queda en el historial. El docente deja de estar activo en este repositorio."
        confirmLabel="Liberar"
      />

      <AssignAdvisorSheet
        repository={repository}
        eligibleAdvisors={eligibleAdvisors}
        canOverride={canOverride}
        mode={canOpenAssign ? sheetMode : null}
        onModeChange={onSheetModeChange}
      />
    </Card>
  );
};
