import { Button } from '@/shared/components/ui/button';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceMode,
  CohortAdvancePeriodOption,
} from '../types';
import { modeExampleLabel } from '../utils/actionLabels';
import { StickyActionBar } from './StickyActionBar';

type StepConfirmProps = {
  destination: CohortAdvancePeriodOption;
  mode: CohortAdvanceMode;
  selectedCareers: CohortAdvanceCareerOption[];
  careers: CohortAdvanceCareerOption[];
  applyCount: number;
  excludedCount: number;
  processing: boolean;
  onBack: () => void;
  onApply: () => void;
};

export const StepConfirm = ({
  destination,
  mode,
  selectedCareers,
  careers,
  applyCount,
  excludedCount,
  processing,
  onBack,
  onApply,
}: StepConfirmProps) => {
  const modeLabel =
    mode === 'advance' ? 'Pasaron al siguiente' : 'Siguen en el mismo';

  const scopeLabel =
    careers.length === 1
      ? `${careers[0].code} — ${careers[0].name}`
      : selectedCareers.length === 0
        ? 'Todas las carreras permitidas'
        : selectedCareers.map((career) => career.code).join(', ');

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h2
        tabIndex={-1}
        className="text-lg font-semibold text-slate-900 outline-none dark:text-slate-100"
      >
        Confirmar y aplicar
      </h2>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Periodo destino</dt>
            <dd className="font-medium">
              {destination.code} · {destination.name}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Efecto</dt>
            <dd className="font-medium">{modeLabel}</dd>
            <dd className="mt-1 text-slate-600 dark:text-slate-400">
              {modeExampleLabel(mode)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Alcance</dt>
            <dd>{scopeLabel}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Resumen</dt>
            <dd className="font-medium text-slate-900 dark:text-slate-100">
              {applyCount} alumnos se actualizarán
              {excludedCount > 0 ? ` · ${excludedCount} excluidos` : null}
            </dd>
          </div>
        </dl>

        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300">
          La operación se registra en auditoría. El avance se aplica alumno por
          alumno: si alguno falla, el resto puede completarse y verás el
          detalle en el resultado.
        </p>
      </section>

      <StickyActionBar summary={`${applyCount} listos para aplicar`}>
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={processing}
        >
          ← Atrás
        </Button>
        <Button type="button" disabled={processing || applyCount === 0} onClick={onApply}>
          {processing
            ? 'Aplicando…'
            : `Aplicar a ${applyCount} alumno${applyCount === 1 ? '' : 's'}`}
        </Button>
      </StickyActionBar>
    </div>
  );
};
