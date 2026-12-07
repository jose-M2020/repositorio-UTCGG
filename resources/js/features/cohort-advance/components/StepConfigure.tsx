import { useId } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ChoiceCardField } from '@/shared/components/form';
import { Button } from '@/shared/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/shared/components/ui/combobox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceMode,
  CohortAdvancePeriodOption,
} from '../types';
import { modeExampleLabel } from '../utils/actionLabels';
import { ConfigBlock } from './ConfigBlock';

type StepConfigureProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
  destinationId: string;
  mode: CohortAdvanceMode;
  selectedCareers: CohortAdvanceCareerOption[];
  processing: boolean;
  configChangedNotice: boolean;
  onDestinationChange: (value: string) => void;
  onModeChange: (value: CohortAdvanceMode) => void;
  onCareersChange: (value: CohortAdvanceCareerOption[]) => void;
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
  destinationId,
  mode,
  selectedCareers,
  processing,
  configChangedNotice,
  onDestinationChange,
  onModeChange,
  onCareersChange,
  onReview,
}: StepConfigureProps) => {
  const careersInputId = useId();
  const careersAnchor = useComboboxAnchor();
  const destination = academicPeriods.find(
    (period) => String(period.id) === destinationId,
  );
  const currentPeriod = academicPeriods.find(
    (period) => period.status === 'current',
  );
  const selectedMode = MODE_OPTIONS.find((option) => option.value === mode);

  const careerLabel = (career: CohortAdvanceCareerOption) =>
    `${career.code} — ${career.name}`;

  const scopeLabel =
    careers.length === 1
      ? careerLabel(careers[0])
      : selectedCareers.length === 0
        ? `Todas las permitidas (${careers.length})`
        : selectedCareers.map((career) => career.code).join(', ');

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
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium text-foreground">Periodo destino</span>
              <Select
                value={destinationId || null}
                onValueChange={(value) => onDestinationChange(value ?? '')}
              >
                <SelectTrigger
                  aria-label="Periodo escolar destino"
                  className="h-10 w-full"
                >
                  <SelectValue placeholder="Selecciona un periodo…">
                    {destination
                      ? `${destination.code} · ${destination.name}`
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {academicPeriods.map((period) => (
                    <SelectItem key={period.id} value={String(period.id)}>
                      {period.code} · {period.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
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
            title="Alcance por carreras"
            description="Filtra programas específicos o deja vacío para incluir todas las carreras permitidas."
          >
            {careers.length === 1 ? (
              <p className="text-sm text-muted-foreground">
                Carrera:{' '}
                <span className="font-medium text-foreground">
                  {careerLabel(careers[0])}
                </span>
              </p>
            ) : careers.length > 1 ? (
              <div className="space-y-2">
                <label
                  htmlFor={careersInputId}
                  className="text-sm font-medium text-foreground"
                >
                  Carreras
                  <span className="ml-1 font-normal text-muted-foreground">
                    (vacío = todas las permitidas)
                  </span>
                </label>
                <Combobox
                  multiple
                  items={careers}
                  value={selectedCareers}
                  onValueChange={onCareersChange}
                  itemToStringLabel={careerLabel}
                  isItemEqualToValue={(left, right) => left.id === right.id}
                >
                  <ComboboxChips ref={careersAnchor} className="min-h-10 w-full">
                    <ComboboxValue>
                      {(value: CohortAdvanceCareerOption[]) => (
                        <>
                          {value.map((career) => (
                            <ComboboxChip
                              key={career.id}
                              aria-label={careerLabel(career)}
                            >
                              {career.code}
                            </ComboboxChip>
                          ))}
                          <ComboboxChipsInput
                            id={careersInputId}
                            placeholder={
                              value.length > 0
                                ? ''
                                : 'Buscar carrera por nombre o clave…'
                            }
                            aria-label="Buscar carrera"
                          />
                        </>
                      )}
                    </ComboboxValue>
                  </ComboboxChips>
                  <ComboboxContent
                    anchor={careersAnchor}
                    className="w-(--anchor-width)"
                  >
                    <ComboboxEmpty>No se encontraron carreras.</ComboboxEmpty>
                    <ComboboxList>
                      {(career: CohortAdvanceCareerOption) => (
                        <ComboboxItem key={career.id} value={career}>
                          {careerLabel(career)}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No hay carreras disponibles para tu alcance.
              </p>
            )}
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
