import { cn } from 'cn';
import { Badge } from '@/shared/components/ui';
import type { PaceBadge, TimelineData } from '../../../types/show';

type PlanTimelineProps = {
  timeline: TimelineData;
  pace: PaceBadge | null;
};

const NODE_STYLES: Record<string, string> = {
  completed: 'bg-emerald-700 text-white',
  current: 'bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-2',
  pending: 'border border-border bg-background text-muted-foreground',
  paused: 'bg-amber-500 text-white',
  dropped: 'bg-muted text-muted-foreground line-through',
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

  return (
    <section
      aria-label="Línea de tiempo del plan"
      className="space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Línea de tiempo del plan
          </h2>
          {timeline.generation ? (
            <span className="text-sm text-muted-foreground">
              Generación {timeline.generation}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {pace ? (
            <Badge
              variant="outline"
              title="Esperado = (periodo actual − ingreso) + 1. Las bajas temporales o cambios de plan pueden alterar el cálculo."
              className={
                pace.status === 'behind'
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                  : undefined
              }
            >
              {pace.label}
            </Badge>
          ) : null}
          {timeline.estimated_graduation ? (
            <span className="text-sm text-muted-foreground">
              Egreso estimado:{' '}
              <strong className="font-medium text-foreground">
                {timeline.estimated_graduation}
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {timeline.stages.length > 0 ? (
        <div className="hidden gap-2 md:flex">
          {timeline.stages.map((stage) => (
            <div
              key={stage.id}
              className="min-w-0 flex-1 border-b-2 border-border pb-2"
              style={{ flexGrow: stage.total_terms }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium">
                  {stage.degree_title ?? stage.education_level ?? 'Etapa'}
                </span>
                {stage.status_label ? (
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {stage.status_label}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <ol
        aria-label="Cuatrimestres del plan"
        className="grid grid-cols-2 gap-3 sm:grid-cols-5 md:grid-cols-10"
      >
        {timeline.nodes.map((node) => {
          const marker = markersByTerm.get(node.term_number);
          const titleParts = [
            `Cuatrimestre ${node.term_number}`,
            node.state_label,
            node.period?.code,
            marker?.project_type,
          ].filter(Boolean);

          return (
            <li
              key={node.term_number}
              className="flex flex-col items-center gap-1"
              title={titleParts.join(' · ')}
            >
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full font-mono text-xs tabular-nums',
                  NODE_STYLES[node.state] ?? NODE_STYLES.pending,
                )}
              >
                {node.term_number}
              </span>
              {marker ? (
                <span className="text-center text-[11px] font-medium text-secondary">
                  {marker.project_type}
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  {node.state_label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
};
