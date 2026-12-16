import { cn } from 'cn';
import { requirementsForStage } from '../../utils/stageRequirements';
import type {
  CurriculumItem,
  CurriculumRequirementItem,
  CurriculumStageItem,
} from '../../types';

type CurriculumTermStripProps = {
  curriculum: CurriculumItem;
  onTermClick: (stage: CurriculumStageItem, termNumber: number) => void;
};

const requirementsAtTerm = (
  requirements: CurriculumRequirementItem[],
  termNumber: number,
): CurriculumRequirementItem[] =>
  requirements.filter((requirement) => requirement.term_number === termNumber);

export const CurriculumTermStrip = ({
  curriculum,
  onTermClick,
}: CurriculumTermStripProps) => {
  if (curriculum.stages.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Secuencia continua de cuatrimestres
          </span>
          <p className="text-xs text-muted-foreground">
            Sin requisito: agregar. Con requisito: editar el existente.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="size-2 rounded-full bg-primary"
              aria-hidden="true"
            />
            Con requisito
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="size-2 rounded-full bg-border"
              aria-hidden="true"
            />
            Sin requisito
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row">
        {curriculum.stages.map((stage) => {
          const stageReqs = requirementsForStage(
            stage,
            curriculum.requirements,
          );
          const terms: number[] = [];
          for (
            let term = stage.first_term_number;
            term <= stage.last_term_number;
            term += 1
          ) {
            terms.push(term);
          }

          return (
            <div
              key={stage.id}
              className="flex min-w-0 flex-col gap-1.5 rounded-md border border-border bg-muted/50 p-2"
              style={{ flexGrow: stage.total_terms, flexBasis: 0 }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-primary">
                  {stage.education_level.code} · Cua.{' '}
                  {stage.first_term_number}–{stage.last_term_number}
                </span>
                <span className="tabular-nums text-xs text-muted-foreground">
                  {stageReqs.length} requisito
                  {stageReqs.length === 1 ? '' : 's'}
                </span>
              </div>
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${stage.total_terms}, minmax(0, 1fr))`,
                }}
              >
                {terms.map((term) => {
                  const atTerm = requirementsAtTerm(
                    curriculum.requirements,
                    term,
                  );
                  const hasRequirement = atTerm.length > 0;
                  const title = hasRequirement
                    ? `Editar: ${atTerm
                        .map((requirement) => requirement.project_type.name)
                        .join(', ')}`
                    : `Agregar requisito en cua. ${term}`;

                  return (
                    <button
                      key={term}
                      type="button"
                      title={title}
                      aria-label={title}
                      onClick={() => onTermClick(stage, term)}
                      className={cn(
                        'flex min-h-11 flex-col items-center justify-center rounded-md border py-2 transition-colors cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        hasRequirement
                          ? 'border-primary/40 bg-primary/10 text-foreground hover:border-primary hover:bg-primary/15'
                          : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground',
                      )}
                    >
                      <span className="font-mono text-xs tabular-nums">
                        {String(term).padStart(2, '0')}
                      </span>
                      <span
                        className={cn(
                          'mt-0.5 size-1.5 rounded-full',
                          hasRequirement ? 'bg-primary' : 'bg-border',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
