import { usePage } from '@inertiajs/react';
import { release } from '@/actions/App/Http/Controllers/RepositoryAdvisorController';
import { AUTH_ABILITIES } from '@/features/auth';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui';
import type { EligibleAdvisorOption, Repository, RepositoryAdvisorSummary } from '../../../../shared/types';
import { ConfirmSubmitButton } from '../ConfirmSubmitButton';
import { formatDate, initialsFromName, presentText } from '../format';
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

const AdvisorRow = ({
  advisor,
  repositorySlug,
  canRelease,
  badge,
}: {
  advisor: RepositoryAdvisorSummary;
  repositorySlug: string;
  canRelease: boolean;
  badge?: string;
}) => {
  const name = presentText(advisor.name) ?? 'Docente sin nombre';
  const reason = presentText(advisor.override_reason);
  const email = presentText(advisor.email);
  const assigned = formatDate(advisor.assigned_at);
  const meta = [email, assigned ? `Asignado ${assigned}` : null].filter(Boolean).join(' · ');
  const loadLabel =
    advisor.load != null && advisor.capacity != null
      ? `${advisor.load}/${advisor.capacity}`
      : null;

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar>
          <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          {meta ? <p className="truncate text-xs text-muted-foreground">{meta}</p> : null}
          <div className="mt-1 flex flex-wrap gap-1">
            {badge ? <Badge variant="secondary">{badge}</Badge> : null}
            {loadLabel ? <Badge variant="outline">{loadLabel}</Badge> : null}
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
        </div>
      </div>
      {canRelease ? (
        <ConfirmSubmitButton
          form={release.form([repositorySlug, advisor.id])}
          title={`¿Liberar a ${name}?`}
          description="La asignación queda en el historial. El docente deja de estar activo en este repositorio."
          confirmLabel="Liberar"
          triggerLabel="Liberar"
        />
      ) : null}
    </div>
  );
};

export const AcademicAdvisorCard = ({
  repository,
  eligibleAdvisors,
  sheetMode,
  onSheetModeChange,
}: AcademicAdvisorCardProps) => {
  const { auth } = usePage().props;
  const canAssign = Boolean(auth.abilities[AUTH_ABILITIES.ADVISORS_ASSIGN]);
  const canOverride = Boolean(
    auth.abilities[AUTH_ABILITIES.ADVISORS_OVERRIDE_CAPACITY],
  );
  const history = repository.advisor_history ?? [];
  const coAdvisors = repository.active_co_advisors ?? [];
  const hasPrimary = Boolean(repository.active_advisor);
  const hasHistory = history.length > 0;
  const visible =
    repository.requires_academic_advisor ||
    hasPrimary ||
    coAdvisors.length > 0 ||
    hasHistory;

  if (!visible) {
    return null;
  }

  const maxCoAdvisors = repository.max_co_advisors ?? 2;
  const canOpenAssign = Boolean(repository.can_assign_advisors);
  const canAddCoAdvisor =
    canOpenAssign && hasPrimary && coAdvisors.length < maxCoAdvisors;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asesor académico</CardTitle>
        <CardDescription>
          Docente principal y co-asesores de apoyo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!repository.project_period_id ? (
          <p className="text-sm text-muted-foreground">
            Repositorio sin periodo (legado). No se pueden asignar asesores.
          </p>
        ) : null}

        {repository.project_period_id && !canOpenAssign && canAssign && !hasPrimary ? (
          <p className="text-sm text-muted-foreground">
            El periodo no está abierto. No se pueden asignar asesores.
          </p>
        ) : null}

        {hasPrimary && repository.active_advisor ? (
          <AdvisorRow
            advisor={repository.active_advisor}
            repositorySlug={repository.slug}
            canRelease={canAssign}
            badge="Principal"
          />
        ) : null}

        {!hasPrimary && repository.project_period_id && canOpenAssign ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Sin asesor principal asignado.
            </p>
            <Button
              type="button"
              size="sm"
              className="min-h-11"
              onClick={() => onSheetModeChange(ASSIGN_ADVISOR_MODES.ASSIGN)}
            >
              Asignar asesor
            </Button>
          </div>
        ) : null}

        {hasPrimary ? (
          <div className="space-y-3 border-t border-border pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium">Co-asesores</h3>
              {hasPrimary && canOpenAssign ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onSheetModeChange(ASSIGN_ADVISOR_MODES.REASSIGN)}
                  >
                    Reasignar
                  </Button>
                  {canAddCoAdvisor ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        onSheetModeChange(ASSIGN_ADVISOR_MODES.CO_ADVISOR)
                      }
                    >
                      Agregar co-asesor
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
            {coAdvisors.length > 0 ? (
              <ul className="space-y-3">
                {coAdvisors.map((advisor) => (
                  <li key={advisor.id}>
                    <AdvisorRow
                      advisor={advisor}
                      repositorySlug={repository.slug}
                      canRelease={canAssign}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Sin co-asesores activos.
              </p>
            )}
          </div>
        ) : null}

        {hasHistory ? (
          <Accordion>
            <AccordionItem value="history">
              <AccordionTrigger>Historial</AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {history.map((item) => {
                    const assigned = formatDate(item.assigned_at);
                    const released = formatDate(item.released_at);
                    const reason = presentText(item.override_reason);

                    return (
                      <li key={item.id}>
                        {presentText(item.name) ?? 'Docente'} ·{' '}
                        {presentText(item.role_label) ?? 'Asesor'}
                        {assigned ? ` · asignado ${assigned}` : ''}
                        {released ? ` · liberado ${released}` : ' · activo'}
                        {reason ? ` · excepción: ${reason}` : ''}
                      </li>
                    );
                  })}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        ) : null}
      </CardContent>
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
