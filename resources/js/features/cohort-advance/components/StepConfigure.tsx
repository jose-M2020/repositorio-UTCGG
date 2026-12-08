import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  ChoiceCardField,
  ComboboxField,
  SelectField,
} from '@/shared/components/form';
import { Button } from '@/shared/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvanceMode,
  CohortAdvancePeriodOption,
} from '../types';
import { modeExampleLabel } from '../utils/actionLabels';
import { ConfigBlock } from './ConfigBlock';

type StepConfigureProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
  entryGenerations: CohortAdvanceEntryGenerationOption[];
  destinationId: string;
  mode: CohortAdvanceMode;
  selectedCareers: CohortAdvanceCareerOption[];
  selectedEntryGenerations: CohortAdvanceEntryGenerationOption[];
  processing: boolean;
  configChangedNotice: boolean;
  onDestinationChange: (value: string) => void;
  onModeChange: (value: CohortAdvanceMode) => void;
  onCareersChange: (value: CohortAdvanceCareerOption[]) => void;
  onEntryGenerationsChange: (
    value: CohortAdvanceEntryGenerationOption[],
  ) => void;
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
  academicPeriods,
  careers,
  entryGenerations,
  destinationId,
  mode,
  selectedCareers,
  selectedEntryGenerations,
  processing,
  configChangedNotice,
  onDestinationChange,
  onModeChange,
  onCareersChange,
  onEntryGenerationsChange,
  onReview,
}: StepConfigureProps) => {
  const destination = academicPeriods.find(
    (period) => String(period.id) === destinationId,
  );
  const currentPeriod = academicPeriods.find(
    (period) => period.status === 'current',
  );
  const selectedMode = MODE_OPTIONS.find((option) => option.value === mode);

  const careerLabel = (career: CohortAdvanceCareerOption) =>
    `${career.code} — ${career.name}`;

  const entryLabel = (entry: CohortAdvanceEntryGenerationOption) => {
    const periodPart = `${entry.code} · ${entry.name}`;
    return entry.generation
      ? `${periodPart} (${entry.generation})`
      : periodPart;
  };

  const selectedCareerIds = selectedCareers.map((career) => career.id);
  const visibleEntryGenerations =
    selectedCareerIds.length === 0
      ? entryGenerations
      : entryGenerations.filter((entry) =>
          entry.career_ids.some((careerId) =>
            selectedCareerIds.includes(careerId),
          ),
        );

  const scopeLabel =
    careers.length === 1
      ? careerLabel(careers[0])
      : selectedCareers.length === 0
        ? `Todas las permitidas (${careers.length})`
        : selectedCareers.map((career) => career.code).join(', ');

  const entryScopeLabel =
    selectedEntryGenerations.length === 0
      ? visibleEntryGenerations.length === 0
        ? 'Sin ingresos registrados'
        : `Todas las de ingreso (${visibleEntryGenerations.length})`
      : selectedEntryGenerations.map((entry) => entry.code).join(', ');

  const canReview = Boolean(destinationId) && !processing;

  const summaryBody = (
    <dl className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <dt className="text-sm text-muted-foreground">Periodo destino</dt>
        <dd className="text-right text-sm font-semibold text-foreground">
          {destination
            ? `${destination.code} · ${destination.name}`
            : 'Sin elegir'}
        </dd>
      </div>
      <div className="flex items-start justify-between gap-3">
        <dt className="text-sm text-muted-foreground">Transición</dt>
        <dd className="text-right text-sm font-semibold text-primary">
          {selectedMode?.label}
        </dd>
      </div>
      <div className="flex items-start justify-between gap-3">
        <dt className="text-sm text-muted-foreground">Carreras</dt>
        <dd className="max-w-[60%] text-right text-sm font-semibold text-foreground">
          {scopeLabel}
        </dd>
      </div>
      <div className="flex items-start justify-between gap-3">
        <dt className="text-sm text-muted-foreground">Ingreso</dt>
        <dd className="max-w-[60%] text-right text-sm font-semibold text-foreground">
          {entryScopeLabel}
        </dd>
      </div>
    </dl>
  );

  const summaryActions = (
    <div className="flex flex-col gap-2.5 border-t border-border pt-4">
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
    </div>
  );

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
          Define periodo destino, la regla de transición y el alcance por
          carreras antes de revisar el listado.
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
            title="Periodo escolar destino"
            description="Elige el ciclo académico al que se asociarán los alumnos."
            trailing={
              currentPeriod ? (
                <span className="inline-flex shrink-0 items-center rounded-full bg-muted px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                  Actual: {currentPeriod.code}
                </span>
              ) : null
            }
          >
            <SelectField
              id="destination-period"
              name="destination_academic_period_id"
              label="Periodo destino"
              placeholder="Selecciona un periodo…"
              value={destinationId || null}
              onValueChange={(value) => onDestinationChange(value ?? '')}
              triggerClassName="h-10"
              aria-label="Periodo escolar destino"
              options={academicPeriods.map((period) => ({
                value: String(period.id),
                label: `${period.code} · ${period.name}`,
              }))}
            />
          </ConfigBlock>

          <ConfigBlock
            index="02"
            title="Regla de transición académica"
            description="Define qué ocurrió con el cuatrimestre del plan de estudios."
          >
            <ChoiceCardField
              name="advance_mode"
              legend="Qué ocurrió con la cohorte"
              value={mode}
              onValueChange={onModeChange}
              options={MODE_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
                description: option.hint,
                badge: `Ej. ${modeExampleLabel(option.value)}`,
              }))}
            />
          </ConfigBlock>

          <ConfigBlock
            index="03"
            title="Alcance por carreras e ingreso"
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
                  onValueChange={onCareersChange}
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
                  label="Generación de ingreso"
                  hint="Vacío = todas. El filtro usa el periodo de ingreso; la generación es solo etiqueta."
                  items={visibleEntryGenerations}
                  value={selectedEntryGenerations}
                  onValueChange={onEntryGenerationsChange}
                  itemToStringLabel={entryLabel}
                  itemToChipLabel={(entry) => entry.generation ?? entry.code}
                  getItemKey={(entry) => entry.id}
                  isItemEqualToValue={(left, right) => left.id === right.id}
                  placeholder="Buscar por periodo o generación…"
                  emptyText="No se encontraron ingresos."
                  aria-label="Buscar generación de ingreso"
                />
              )}
            </div>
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
                Verifica los parámetros antes de revisar el listado.
              </p>
            </header>

            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/50 p-4">
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Periodo
                </span>
                <span className="mt-1 text-lg font-semibold tabular-nums text-primary">
                  {destination?.code ?? '—'}
                </span>
              </div>
              <div className="flex flex-col border-l border-border pl-3">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Alcance
                </span>
                <span className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {selectedCareers.length === 0
                    ? careers.length || '—'
                    : selectedCareers.length}
                </span>
              </div>
            </div>

            {summaryBody}
            {summaryActions}
          </article>
        </aside>

        <Collapsible className="lg:hidden lg:col-span-12">
          <CollapsibleTrigger className="flex w-full items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm font-medium">
            Resumen del avance
            <ChevronDown className="size-4" aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-4 rounded-xl border border-border bg-card p-4 shadow-sm">
            {summaryBody}
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
};
