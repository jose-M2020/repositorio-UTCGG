import { CheckIcon } from 'lucide-react';
import { cn } from 'cn';
import type { RepositoryCreateStep } from '../../constants/repositoryCreateSteps';

type RepositoryCreateStepNavProps = {
  steps: RepositoryCreateStep[];
  currentIndex: number;
  /** Last step reached; the ones after it can't be selected yet. */
  furthestIndex: number;
  onStepSelect: (index: number) => void;
};

export const RepositoryCreateStepNav = ({
  steps,
  currentIndex,
  furthestIndex,
  onStepSelect,
}: RepositoryCreateStepNavProps) => (
  <nav
    aria-label="Pasos para crear el proyecto"
    className="border-b border-border p-4 md:border-r md:border-b-0"
  >
    <p className="text-sm text-muted-foreground md:hidden">
      Paso {currentIndex + 1} de {steps.length} ·{' '}
      <span className="font-medium text-foreground">
        {steps[currentIndex].label}
      </span>
    </p>

    <ol className="hidden space-y-1 md:block">
      {steps.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isReached = index <= furthestIndex;

        return (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => onStepSelect(index)}
              disabled={!isReached}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors outline-none',
                'focus-visible:ring-3 focus-visible:ring-ring/50',
                isCurrent
                  ? 'bg-primary/10'
                  : 'enabled:cursor-pointer enabled:hover:bg-muted',
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums',
                  isCurrent
                    ? 'border-primary bg-primary text-primary-foreground'
                    : isReached
                      ? 'border-primary text-primary'
                      : 'border-border text-muted-foreground',
                )}
              >
                {isReached && !isCurrent ? (
                  <CheckIcon className="size-3.5" aria-hidden="true" />
                ) : (
                  index + 1
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    'block font-medium',
                    isCurrent
                      ? 'text-primary'
                      : isReached
                        ? 'text-foreground'
                        : 'text-muted-foreground',
                  )}
                >
                  {step.label}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {step.description}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  </nav>
);
