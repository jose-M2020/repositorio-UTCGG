import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvancePeriodOption,
} from '../types';

type ConfigureSummaryProps = {
  destination: CohortAdvancePeriodOption | undefined;
  laggingPeriod: CohortAdvancePeriodOption | undefined;
  modeLabel: string | undefined;
  careers: CohortAdvanceCareerOption[];
  selectedCareers: CohortAdvanceCareerOption[];
  visibleEntryGenerations: CohortAdvanceEntryGenerationOption[];
  selectedEntryGenerations: CohortAdvanceEntryGenerationOption[];
  showActions?: boolean;
  processing?: boolean;
  onReview?: () => void;
};

const careerLabel = (career: CohortAdvanceCareerOption) =>
  `${career.code} — ${career.name}`;

const entryDisplayLabel = (entry: CohortAdvanceEntryGenerationOption) =>
  entry.generation ?? entry.code;

const formatList = (items: string[]): string => {
  if (items.length === 0) {
    return '';
  }
  if (items.length === 1) {
    return items[0];
  }
  if (items.length === 2) {
    return `${items[0]} y ${items[1]}`;
  }
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
};

type PeriodCardProps = {
  label: string;
  name: string;
  emphasize?: boolean;
  badge?: string;
};

const PeriodCard = ({ label, name, emphasize = false, badge }: PeriodCardProps) => (
  <div
    className={
      emphasize
        ? 'flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-primary/30 bg-primary/5 p-3'
        : 'flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-border bg-muted/40 p-3'
    }
  >
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      {badge ? (
        <Badge
          variant="outline"
          className="border-amber-300 bg-amber-50 px-1.5 py-0 text-[10px] font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100"
        >
          {badge}
        </Badge>
      ) : null}
    </div>
    <p
      className={
        emphasize
          ? 'text-sm font-semibold leading-snug text-primary text-balance'
          : 'text-sm font-semibold leading-snug text-foreground text-balance'
      }
    >
      {name}
    </p>
  </div>
);

export const ConfigureSummary = ({
  destination,
  laggingPeriod,
  modeLabel,
  careers,
  selectedCareers,
  visibleEntryGenerations,
  selectedEntryGenerations,
  showActions = false,
  processing = false,
  onReview,
}: ConfigureSummaryProps) => {
  const scopeLabel =
    careers.length === 1
      ? careerLabel(careers[0])
      : selectedCareers.length === 0
        ? `Todas (${careers.length})`
        : selectedCareers.map((career) => career.code).join(', ');

  const entryScopeLabel =
    selectedEntryGenerations.length === 0
      ? visibleEntryGenerations.length === 0
        ? 'Sin generaciones registradas'
        : `Todas (${visibleEntryGenerations.length})`
      : selectedEntryGenerations.map(entryDisplayLabel).join(', ');

  const entrySource =
    selectedEntryGenerations.length > 0
      ? selectedEntryGenerations
      : visibleEntryGenerations;

  const anchoredSequences = entrySource
    .map((entry) => entry.min_anchor_sequence)
    .filter((sequence): sequence is number => sequence !== null);

  const distinctAnchorSequences = new Set(anchoredSequences);
  const hasMixedAnchors = distinctAnchorSequences.size > 1;
  const minAnchorSequence =
    anchoredSequences.length > 0 ? Math.min(...anchoredSequences) : null;

  const laggingEntries =
    minAnchorSequence === null
      ? []
      : entrySource.filter(
          (entry) => entry.min_anchor_sequence === minAnchorSequence,
        );

  const selectedCareerIdSet =
    selectedCareers.length > 0
      ? new Set(selectedCareers.map((career) => career.id))
      : null;

  const laggingCareerCodes = [
    ...new Set(
      laggingEntries.flatMap((entry) =>
        entry.career_ids.filter(
          (careerId) =>
            selectedCareerIdSet === null || selectedCareerIdSet.has(careerId),
        ),
      ),
    ),
  ]
    .map((careerId) => careers.find((career) => career.id === careerId)?.code)
    .filter((code): code is string => Boolean(code));

  const laggingGenerationLabels = [
    ...new Set(laggingEntries.map(entryDisplayLabel)),
  ];

  const laggingScopeParts: string[] = [];
  if (laggingCareerCodes.length > 0) {
    laggingScopeParts.push(
      laggingCareerCodes.length === 1
        ? `carrera ${laggingCareerCodes[0]}`
        : `carreras ${formatList(laggingCareerCodes)}`,
    );
  }
  if (laggingGenerationLabels.length > 0) {
    laggingScopeParts.push(
      laggingGenerationLabels.length === 1
        ? `generación ${laggingGenerationLabels[0]}`
        : `generaciones ${formatList(laggingGenerationLabels)}`,
    );
  }
  const laggingScopeText = formatList(laggingScopeParts);

  const canReview = Boolean(destination) && Boolean(laggingPeriod) && !processing;

  const destinationRule =
    destination && laggingPeriod && !hasMixedAnchors ? (
      <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
        Periodo destino = siguiente periodo tras el actual del alcance. Todo el
        alcance está alineado en{' '}
        <span className="font-medium text-foreground">
          {laggingPeriod.name}
        </span>
        ; el destino aplica a todos.
      </p>
    ) : null;

  const mixedAlert =
    destination && laggingPeriod && hasMixedAnchors ? (
      <Alert className="border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100 *:data-[slot=alert-description]:text-amber-900/80 dark:*:data-[slot=alert-description]:text-amber-100/80">
        <AlertTriangle />
        <AlertTitle>Alcance con periodos distintos</AlertTitle>
        <AlertDescription>
          Periodo destino = siguiente periodo tras el actual más atrasado
          {laggingScopeText ? (
            <>
              {' '}
              (
              <span className="font-medium text-inherit">
                {laggingScopeText}
              </span>{' '}
              en{' '}
              <span className="font-medium text-inherit">
                {laggingPeriod.name}
              </span>
              )
            </>
          ) : (
            <>
              {' '}
              (
              <span className="font-medium text-inherit">
                {laggingPeriod.name}
              </span>
              )
            </>
          )}
          . Solo se actualiza ese grupo; el resto se omite hasta su siguiente
          periodo.
        </AlertDescription>
      </Alert>
    ) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-stretch gap-2">
        <PeriodCard
          label="Periodo actual"
          name={laggingPeriod?.name ?? '—'}
          badge={hasMixedAnchors ? 'Más atrasado' : undefined}
        />
        <div
          className="flex shrink-0 flex-col items-center justify-center px-0.5"
          aria-hidden="true"
        >
          <ArrowRight className="size-4 text-muted-foreground" />
        </div>
        <PeriodCard
          label="Periodo destino"
          name={destination?.name ?? '—'}
          emphasize={Boolean(destination)}
        />
      </div>

      <dl className="flex flex-col gap-3 border-t border-border pt-3">
        <div className="flex items-start justify-between gap-3">
          <dt className="text-sm text-muted-foreground">Transición</dt>
          <dd className="text-right text-sm font-semibold text-foreground">
            {modeLabel}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-sm text-muted-foreground">Carreras</dt>
          <dd className="max-w-[60%] text-right text-sm font-semibold text-foreground">
            {scopeLabel}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-sm text-muted-foreground">Generaciones</dt>
          <dd className="max-w-[60%] text-right text-sm font-semibold text-foreground">
            {entryScopeLabel}
          </dd>
        </div>
      </dl>

      {destinationRule || mixedAlert || showActions ? (
        <div className="space-y-3 border-t border-border pt-4">
          {destinationRule}
          {mixedAlert}
          {showActions ? (
            <>
              <Button
                type="button"
                size="lg"
                className="h-10 w-full gap-2"
                disabled={!canReview}
                onClick={onReview}
              >
                {processing ? 'Calculando…' : 'Revisar alumnos'}
                {!processing ? (
                  <ArrowRight className="size-4" aria-hidden="true" />
                ) : null}
              </Button>
              <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
                Aplica a alumnos activos con cuatrimestre y periodo. Los casos
                puntuales van en Por archivo (CSV).
              </p>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
