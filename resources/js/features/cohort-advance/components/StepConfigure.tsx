import { ArrowRight, ChevronDown } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { ChoiceCardField, ComboboxField } from '@/shared/components/form';
import { Button } from '@/shared/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import { useCohortAdvanceStore } from '../store';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvanceMode,
  CohortAdvancePeriodOption,
} from '../types';
import { modeExampleLabel } from '../utils/actionLabels';
import { ConfigBlock } from './ConfigBlock';
import { ConfigureSummary } from './ConfigureSummary';

type StepConfigureProps = {
  careers: CohortAdvanceCareerOption[];
  visibleEntryGenerations: CohortAdvanceEntryGenerationOption[];
  destination: CohortAdvancePeriodOption | undefined;
  laggingPeriod: CohortAdvancePeriodOption | undefined;
  hasAnchoredStudents: boolean;
  onReview: () => void;
};

const MODE_OPTIONS: Array<{
  value: CohortAdvanceMode;
  label: string;
  hint: string;
}> = [
  {
    value: 'advance',
    label: 'Pasaron al siguiente',
    hint: 'Sube el cuatrimestre del plan y lo asocia al periodo destino.',
  },
  {
    value: 'confirm',
    label: 'Siguen en el mismo',
    hint: 'El número no cambia. Solo se actualiza el periodo escolar.',
  },
];

export const StepConfigure = ({
  careers,
  visibleEntryGenerations,
  destination,
  laggingPeriod,
  hasAnchoredStudents,
  onReview,
}: StepConfigureProps) => {
  const {
    mode,
    selectedCareers,
    selectedEntryGenerations,
    processing,
    configChangedNotice,
    setMode,
    setSelectedCareers,
    setSelectedEntryGenerations,
  } = useCohortAdvanceStore(
    useShallow((state) => ({
      mode: state.mode,
      selectedCareers: state.selectedCareers,
      selectedEntryGenerations: state.selectedEntryGenerations,
      processing: state.processing,
      configChangedNotice: state.configChangedNotice,
      setMode: state.setMode,
      setSelectedCareers: state.setSelectedCareers,
      setSelectedEntryGenerations: state.setSelectedEntryGenerations,
    })),
  );

  const selectedMode = MODE_OPTIONS.find((option) => option.value === mode);

  const careerLabel = (career: CohortAdvanceCareerOption) =>
    `${career.code} — ${career.name}`;
  const entryLabel = (entry: CohortAdvanceEntryGenerationOption) =>
    entry.generation ?? `${entry.code} · ${entry.name}`;

  const canReview = Boolean(destination) && hasAnchoredStudents && !processing;

  const summaryProps = {
    destination,
    laggingPeriod,
    modeLabel: selectedMode?.label,
    careers,
    selectedCareers,
    visibleEntryGenerations,
    selectedEntryGenerations,
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight text-foreground outline-none"
        >
          Configurar avance
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          El periodo destino lo fija el grupo más atrasado del alcance. Define
          carreras, generaciones y la regla de transición antes de revisar.
        </p>
      </div>

      {configChangedNotice ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Cambiaste la configuración; vuelve a revisar los alumnos.
        </p>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-8">
          <ConfigBlock
            index="01"
            title="Alcance por carreras y generaciones"
            description="Filtra por carrera y por periodo de ingreso (generación). Vacío = todas las opciones disponibles."
          >
            <div className="space-y-5">
              {careers.length === 1 ? (
                <p className="text-sm text-muted-foreground">
                  Carrera:{' '}
                  <span className="font-medium text-foreground">
                    {careerLabel(careers[0])}
                  </span>
                </p>
              ) : careers.length > 1 ? (
                <ComboboxField
                  id="cohort-advance-careers"
                  label="Carreras"
                  hint="Vacío = todas las permitidas"
                  items={careers}
                  value={selectedCareers}
                  onValueChange={setSelectedCareers}
                  itemToStringLabel={careerLabel}
                  itemToChipLabel={(career) => career.code}
                  getItemKey={(career) => career.id}
                  isItemEqualToValue={(left, right) => left.id === right.id}
                  placeholder="Buscar carrera por nombre o clave…"
                  emptyText="No se encontraron carreras."
                  aria-label="Buscar carrera"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  No hay carreras disponibles para tu alcance.
                </p>
              )}

              {visibleEntryGenerations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No hay generaciones de ingreso registradas para el alcance
                  actual.
                </p>
              ) : (
                <ComboboxField
                  id="cohort-advance-entry-generations"
                  label="Generaciones"
                  hint="Vacío = todas. El filtro usa el periodo de ingreso; la generación es solo etiqueta."
                  items={visibleEntryGenerations}
                  value={selectedEntryGenerations}
                  onValueChange={setSelectedEntryGenerations}
                  itemToStringLabel={entryLabel}
                  itemToChipLabel={(entry) => entry.generation ?? entry.code}
                  getItemKey={(entry) => entry.id}
                  isItemEqualToValue={(left, right) => left.id === right.id}
                  placeholder="Buscar por periodo o generación…"
                  emptyText="No se encontraron generaciones."
                  aria-label="Buscar generación de ingreso"
                />
              )}
            </div>
          </ConfigBlock>

          {!hasAnchoredStudents ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
              No hay alumnos activos con periodo asignado en este alcance. Usa
              Por archivo (CSV) para asignar su periodo inicial.
            </p>
          ) : !destination ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
              No existe el periodo escolar inmediato siguiente en el catálogo.
              Créalo primero en Periodos escolares para poder avanzar esta
              cohorte.
            </p>
          ) : null}

          <ConfigBlock
            index="02"
            title="Regla de transición académica"
            description="Define qué ocurrió con el cuatrimestre del plan de estudios."
          >
            <ChoiceCardField
              name="advance_mode"
              legend="Qué ocurrió con la cohorte"
              value={mode}
              onValueChange={setMode}
              options={MODE_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
                description: option.hint,
                badge: `Ej. ${modeExampleLabel(option.value)}`,
              }))}
            />
          </ConfigBlock>

          <div className="lg:hidden">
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
          </div>
        </div>

        <aside className="hidden lg:col-span-4 lg:sticky lg:top-6 lg:block">
          <article className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-sm">
            <header className="space-y-1 border-b border-border pb-4">
              <span className="text-[11px] font-semibold tracking-wider text-primary uppercase">
                Vista previa
              </span>
              <h3 className="text-base font-semibold text-foreground">
                Resumen del avance
              </h3>
              <p className="text-sm text-muted-foreground">
                El destino es el siguiente periodo tras el actual del alcance.
              </p>
            </header>

            <ConfigureSummary
              {...summaryProps}
              showActions
              processing={processing}
              onReview={onReview}
            />
          </article>
        </aside>

        <Collapsible className="lg:hidden lg:col-span-12">
          <CollapsibleTrigger className="flex w-full items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm font-medium">
            Resumen del avance
            <ChevronDown className="size-4" aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-4 rounded-xl border border-border bg-card p-4 shadow-sm">
            <ConfigureSummary {...summaryProps} />
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
};
