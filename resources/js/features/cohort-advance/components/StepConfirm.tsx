import { useState } from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { useCohortAdvanceStore } from '../store';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvancePeriodOption,
} from '../types';
import { modeExampleLabel, isRowSelectable } from '../utils/actionLabels';
import { selectedEligibleCount } from '../utils/reviewStats';

type StepConfirmProps = {
  destination: CohortAdvancePeriodOption;
  careers: CohortAdvanceCareerOption[];
  entryGenerations: CohortAdvanceEntryGenerationOption[];
  onApply: () => void;
};

export const StepConfirm = ({
  destination,
  careers,
  entryGenerations,
  onApply,
}: StepConfirmProps) => {
  const [confirmed, setConfirmed] = useState(false);
  const {
    mode,
    selectedCareers,
    selectedEntryGenerations,
    preview,
    processing,
    rowSelection,
    goToStep,
  } = useCohortAdvanceStore(
    useShallow((state) => ({
      mode: state.mode,
      selectedCareers: state.selectedCareers,
      selectedEntryGenerations: state.selectedEntryGenerations,
      preview: state.preview,
      processing: state.processing,
      rowSelection: state.rowSelection,
      goToStep: state.goToStep,
    })),
  );

  const rows = preview?.rows ?? [];
  const applyCount = selectedEligibleCount(rows, rowSelection);
  const excludedCount = rows.filter(
    (row) =>
      isRowSelectable(row) && !rowSelection[String(row.student_profile_id)],
  ).length;

  const modeLabel =
    mode === 'advance' ? 'Pasaron al siguiente' : 'Siguen en el mismo';

  const scopeLabel =
    careers.length === 1
      ? `${careers[0].code} — ${careers[0].name}`
      : selectedCareers.length === 0
        ? `Todas las carreras permitidas (${careers.length})`
        : selectedCareers.map((career) => career.code).join(', ');

  const entryScopeLabel =
    selectedEntryGenerations.length === 0
      ? entryGenerations.length === 0
        ? 'Sin ingresos registrados'
        : `Todas las de ingreso (${entryGenerations.length})`
      : selectedEntryGenerations
          .map((entry) => entry.generation ?? entry.code)
          .join(', ');

  const canApply = confirmed && applyCount > 0 && !processing;

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight text-foreground outline-none"
        >
          Confirmar y aplicar
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Revisa los datos finales antes de ejecutar el cambio en el historial
          académico.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <article className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5">
                <h3 className="text-lg font-semibold text-foreground">
                  Resumen de la operación
                </h3>
                <p className="text-sm text-muted-foreground">
                  Parámetros que se aplicarán a los alumnos seleccionados.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Listo para aplicar
              </span>
            </header>

            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-4">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Periodo destino
                </dt>
                <dd className="text-sm font-semibold tabular-nums text-foreground">
                  {destination.name}
                </dd>
              </div>

              <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-4">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Efecto en cuatrimestre
                </dt>
                <dd className="flex flex-col items-start gap-1">
                  <span className="text-sm font-semibold text-foreground">
                    {modeLabel}
                  </span>
                  <span className="rounded bg-accent px-2 py-0.5 font-mono text-[11px] text-accent-foreground">
                    {modeExampleLabel(mode)}
                  </span>
                </dd>
              </div>

              <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-4">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Alcance de carreras
                </dt>
                <dd className="text-sm font-semibold text-foreground">
                  {scopeLabel}
                </dd>
              </div>

              <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-4">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Generación de ingreso
                </dt>
                <dd className="text-sm font-semibold text-foreground">
                  {entryScopeLabel}
                </dd>
              </div>

              <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-4">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Resumen de impacto
                </dt>
                <dd className="text-sm font-semibold text-primary tabular-nums">
                  {applyCount} alumnos se actualizarán
                  {excludedCount > 0 ? ` · ${excludedCount} excluidos` : null}
                </dd>
              </div>
            </dl>

            <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-4">
              <ShieldCheck
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Registro en auditoría y ejecución individual
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  La operación se registra en auditoría. El avance se aplica
                  alumno por alumno: si alguno falla, el resto puede
                  completarse y verás el detalle en el resultado.
                </p>
              </div>
            </div>
          </article>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-6">
          <article className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-sm">
            <header className="space-y-1 border-b border-border pb-4">
              <span className="text-[11px] font-semibold tracking-wider text-primary uppercase">
                Ejecución final
              </span>
              <h3 className="text-base font-semibold text-foreground">
                Aplicar avance
              </h3>
              <p className="text-sm text-muted-foreground">
                Confirma para actualizar los registros seleccionados.
              </p>
            </header>

            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/50 p-4">
              <span className="text-sm text-muted-foreground">
                Listos para aplicar
              </span>
              <span className="text-2xl font-semibold tabular-nums text-primary">
                {applyCount}
              </span>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5">
              <Checkbox
                checked={confirmed}
                onCheckedChange={(checked) => setConfirmed(checked === true)}
                className="mt-0.5"
                aria-label="Confirmar periodo destino y regla de transición"
              />
              <span className="text-sm leading-relaxed text-muted-foreground text-pretty">
                Confirmo que el periodo destino y la regla de transición son
                correctos.
              </span>
            </label>

            <footer className="flex flex-col gap-2.5 border-t border-border pt-4">
              <Button
                type="button"
                size="lg"
                className="h-10 w-full gap-2"
                disabled={!canApply}
                onClick={onApply}
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {processing
                  ? 'Aplicando…'
                  : `Aplicar a ${applyCount} alumno${applyCount === 1 ? '' : 's'}`}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-10 w-full gap-2"
                onClick={() => goToStep(2)}
                disabled={processing}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Atrás
              </Button>
            </footer>
          </article>
        </aside>
      </div>
    </div>
  );
};
