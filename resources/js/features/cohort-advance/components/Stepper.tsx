import { cn } from 'cn';
import type { WizardStep } from '../types';

const STEPS: Array<{ step: WizardStep; label: string }> = [
  { step: 1, label: 'Configurar' },
  { step: 2, label: 'Revisar alumnos' },
  { step: 3, label: 'Confirmar' },
];

type StepperProps = {
  currentStep: WizardStep;
};

export const Stepper = ({ currentStep }: StepperProps) => {
  const current = STEPS.find((item) => item.step === currentStep);

  return (
    <div className="space-y-3">
      <div className="md:hidden">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
          Paso {currentStep} de 3 · {current?.label}
        </p>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={currentStep}
          aria-label={`Progreso del asistente: paso ${currentStep} de 3`}
        >
          <div
            className="h-full rounded-full bg-slate-900 transition-all dark:bg-slate-100"
            style={{ width: `${(currentStep / 3) * 100}%` }}
          />
        </div>
      </div>

      <ol className="hidden items-center gap-2 md:flex" aria-label="Pasos del avance">
        {STEPS.map((item, index) => {
          const isCurrent = item.step === currentStep;
          const isComplete = item.step < currentStep;

          return (
            <li key={item.step} className="flex min-w-0 items-center gap-2">
              {index > 0 ? (
                <span
                  className="mx-1 hidden h-px w-8 bg-slate-200 sm:block dark:bg-slate-700"
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm',
                  isCurrent &&
                    'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900',
                  isComplete &&
                    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
                  !isCurrent &&
                    !isComplete &&
                    'text-slate-500 dark:text-slate-400',
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="font-medium tabular-nums">{item.step}</span>
                <span>{item.label}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
