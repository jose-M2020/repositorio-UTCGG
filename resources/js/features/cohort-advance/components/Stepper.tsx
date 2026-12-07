import { Check } from 'lucide-react';
import { cn } from 'cn';
import type { WizardStep } from '../types';

const STEPS: Array<{
  step: WizardStep;
  label: string;
  pendingHint: string;
}> = [
  {
    step: 1,
    label: 'Configurar parámetros',
    pendingHint: 'Periodo y reglas',
  },
  {
    step: 2,
    label: 'Revisar alumnos',
    pendingHint: 'Validar listado y excepciones',
  },
  {
    step: 3,
    label: 'Confirmar aplicación',
    pendingHint: 'Ejecutar actualización en cohorte',
  },
];

type StepperProps = {
  currentStep: WizardStep;
  /** Optional completed-step captions (e.g. period · mode). */
  stepHints?: Partial<Record<WizardStep, string>>;
};

export const Stepper = ({ currentStep, stepHints }: StepperProps) => {
  const current = STEPS.find((item) => item.step === currentStep);

  return (
    <section
      aria-label="Progreso del flujo"
      className="rounded-xl border border-border bg-card px-4 py-4 shadow-sm sm:px-6"
    >
      <div className="md:hidden">
        <p className="text-sm font-semibold text-foreground">
          Paso {currentStep} de 3 · {current?.label}
        </p>
        <p className="mt-0.5 text-xs text-primary">
          Paso actual · {current?.pendingHint}
        </p>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={currentStep}
          aria-label={`Progreso del asistente: paso ${currentStep} de 3`}
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(currentStep / 3) * 100}%` }}
          />
        </div>
      </div>

      <ol className="hidden grid-cols-3 items-center gap-4 md:grid">
        {STEPS.map((item, index) => {
          const isCurrent = item.step === currentStep;
          const isComplete = item.step < currentStep;
          const hint =
            isComplete && stepHints?.[item.step]
              ? stepHints[item.step]
              : isCurrent
                ? `Paso actual · ${item.pendingHint}`
                : item.pendingHint;

          return (
            <li
              key={item.step}
              className={cn(
                'flex items-center gap-3',
                index > 0 && 'border-l border-border pl-5',
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                  isCurrent && 'bg-primary text-primary-foreground',
                  isComplete && 'bg-accent text-accent-foreground',
                  !isCurrent &&
                    !isComplete &&
                    'border border-border bg-muted text-muted-foreground',
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {isComplete ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  item.step
                )}
              </span>
              <div className="min-w-0 flex flex-col">
                <span
                  className={cn(
                    'truncate text-sm font-semibold',
                    isCurrent || isComplete
                      ? 'text-foreground'
                      : 'text-muted-foreground',
                  )}
                >
                  {item.label}
                </span>
                <span
                  className={cn(
                    'truncate text-xs',
                    isCurrent ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {hint}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
