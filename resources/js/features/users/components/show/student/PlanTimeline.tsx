import type { CSSProperties } from 'react';
import { cn } from 'cn';
import {
  Badge,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui';
import type {
  PaceBadge,
  TimelineData,
  TimelineMarker,
  TimelineNode,
} from '../../../types/show';

type PlanTimelineProps = {
  timeline: TimelineData;
  pace: PaceBadge | null;
};

type TimelineNodeState =
  | 'completed'
  | 'current'
  | 'pending'
  | 'paused'
  | 'dropped';

const NODE_STYLES: Record<TimelineNodeState, string> = {
  completed: 'bg-primary text-primary-foreground',
  current: 'bg-primary text-primary-foreground',
  pending: 'border border-border bg-card text-muted-foreground',
  paused: 'bg-amber-500 text-white dark:bg-amber-600',
  dropped: 'bg-muted text-muted-foreground line-through',
};

/** Expanding ripple behind the current-term marker (timeline + legend). */
const CurrentRipple = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      'pointer-events-none absolute inset-0 rounded-full bg-primary/45',
      'motion-safe:animate-ping motion-reduce:animate-none',
      className,
    )}
  />
);

/** Light underline derived from the theme primary, shifted per stage. */
const stageUnderlineColor = (stageId: number): string => {
  const hueShift = (stageId * 47) % 360;

  return `color-mix(in oklab, oklch(from var(--primary) l c calc(h + ${hueShift})) 42%, transparent)`;
};

const LEGEND_ITEMS: { state: TimelineNodeState; label: string }[] = [
  { state: 'completed', label: 'Cursado' },
  { state: 'current', label: 'Actual' },
  { state: 'pending', label: 'Pendiente' },
  { state: 'paused', label: 'En pausa' },
  { state: 'dropped', label: 'Baja' },
];

const resolveNodeState = (state: string): TimelineNodeState => {
  if (state in NODE_STYLES) {
    return state as TimelineNodeState;
  }

  return 'pending';
};

const buildNodeDescription = (
  node: TimelineNode,
  marker: TimelineMarker | undefined,
): string =>
  [
    `Cuatrimestre ${node.term_number}`,
    node.state_label,
    node.period?.code,
    marker?.project_type,
  ]
    .filter(Boolean)
    .join(' · ');

type TimelineNodeItemProps = {
  node: TimelineNode;
  marker: TimelineMarker | undefined;
};

const TimelineNodeItem = ({ node, marker }: TimelineNodeItemProps) => {
  const description = buildNodeDescription(node, marker);
  const nodeState = resolveNodeState(node.state);

  const isCurrent = nodeState === 'current';

  return (
    <li className="relative z-10 flex min-w-0 flex-col items-center gap-1.5">
      <Tooltip>
        <TooltipTrigger
          render={
            <span
              tabIndex={0}
              aria-label={description}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'relative flex size-8 items-center justify-center rounded-full font-mono text-xs tabular-nums',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                NODE_STYLES[nodeState],
                isCurrent && 'ring-2 ring-primary ring-offset-2 ring-offset-card',
              )}
            />
          }
        >
          {isCurrent ? <CurrentRipple className="-inset-1" /> : null}
          <span className="relative z-10">{node.term_number}</span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs text-xs">
          {description}
        </TooltipContent>
      </Tooltip>
      {marker?.project_type ? (
        <span className="max-w-full truncate rounded-md bg-accent px-1.5 py-0.5 text-center text-[10px] font-medium text-accent-foreground">
          {marker.project_type}
        </span>
      ) : (
        <span className="h-4" aria-hidden />
      )}
    </li>
  );
};

type LegendSwatchProps = {
  state: TimelineNodeState;
};

const LegendSwatch = ({ state }: LegendSwatchProps) => {
  if (state === 'current') {
    return (
      <span
        aria-hidden
        className="relative flex size-3 shrink-0 items-center justify-center"
      >
        <CurrentRipple />
        <span className="relative z-10 size-2.5 rounded-full bg-primary ring-1 ring-primary ring-offset-1 ring-offset-card" />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={cn('size-2.5 shrink-0 rounded-full', NODE_STYLES[state])}
    />
  );
};

export const PlanTimeline = ({ timeline, pace }: PlanTimelineProps) => {
  if (timeline.nodes.length === 0) {
    return (
      <section className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
        Sin plan de estudios asignado para construir la línea de tiempo.
      </section>
    );
  }

  const markersByTerm = new Map(
    timeline.markers.map((marker) => [marker.term_number, marker]),
  );
  const nodeCount = timeline.nodes.length;
  const trackColumnsStyle = {
    gridTemplateColumns: `repeat(${nodeCount}, minmax(2.75rem, 1fr))`,
  };
  const visibleStates = new Set(
    timeline.nodes.map((node) => resolveNodeState(node.state)),
  );
  const legendItems = LEGEND_ITEMS.filter((item) =>
    visibleStates.has(item.state),
  );

  return (
    <section
      aria-label="Línea de tiempo del plan"
      className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Línea de tiempo del plan
          </h2>
          {timeline.generation ? (
            <span className="text-sm text-muted-foreground">
              Generación {timeline.generation}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {pace ? (
            <Badge
              variant="outline"
              title="Esperado = (periodo actual − ingreso) + 1. Las bajas temporales o cambios de plan pueden alterar el cálculo."
              className={
                pace.status === 'behind'
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                  : undefined
              }
            >
              {pace.label}
            </Badge>
          ) : null}
          {timeline.estimated_graduation ? (
            <span className="text-sm text-muted-foreground">
              Egreso:{' '}
              <strong className="font-medium text-foreground">
                {timeline.estimated_graduation}
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {legendItems.length > 0 ? (
        <ul
          aria-label="Leyenda de estados"
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5"
        >
          {legendItems.map((item) => (
            <li
              key={item.state}
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <LegendSwatch state={item.state} />
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div
          className="grid min-w-full gap-x-3 gap-y-3"
          style={
            {
              ...trackColumnsStyle,
              minWidth: `max(100%, calc(${nodeCount} * 2.75rem + ${(nodeCount - 1) * 0.75}rem))`,
            } as CSSProperties
          }
        >
          {[...timeline.stages]
            .sort((a, b) => a.position - b.position)
            .map((stage) => {
              const span = timeline.nodes.filter(
                (node) =>
                  node.term_number >= stage.first_term_number &&
                  node.term_number <= stage.last_term_number,
              ).length;

              return (
                <div
                  key={stage.id}
                  className="min-w-0 border-b-2 pb-2"
                  style={{
                    gridColumn: `span ${Math.max(span, 1)}`,
                    borderBottomColor: stageUnderlineColor(stage.id),
                  }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium text-foreground">
                      {stage.degree_title ?? stage.education_level ?? 'Etapa'}
                    </span>
                    {stage.status_label ? (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {stage.status_label}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}

          <ol
            aria-label="Cuatrimestres del plan"
            className="relative col-span-full grid gap-x-3"
            style={trackColumnsStyle}
          >
            {nodeCount > 1 ? (
              <span
                aria-hidden
                className="pointer-events-none absolute top-4 h-px bg-border"
                style={{
                  left: `calc(100% / ${nodeCount} / 2)`,
                  right: `calc(100% / ${nodeCount} / 2)`,
                }}
              />
            ) : null}
            {timeline.nodes.map((node) => (
              <TimelineNodeItem
                key={node.term_number}
                node={node}
                marker={markersByTerm.get(node.term_number)}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
