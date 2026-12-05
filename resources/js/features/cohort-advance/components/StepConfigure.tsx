import { useId } from 'react';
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
import { cn } from 'cn';
import { ChevronDown } from 'lucide-react';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceMode,
  CohortAdvancePeriodOption,
} from '../types';
import { modeExampleLabel } from '../utils/actionLabels';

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
  const selectedMode = MODE_OPTIONS.find((option) => option.value === mode);

  const careerLabel = (career: CohortAdvanceCareerOption) =>
    `${career.code} — ${career.name}`;

  const summary = (
    <dl className="space-y-3 text-sm">
      <div>
        <dt className="text-xs text-slate-500">Periodo destino</dt>
        <dd className="font-medium text-slate-900 dark:text-slate-100">
          {destination
            ? `${destination.code} · ${destination.name}`
            : 'Sin elegir'}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">Efecto</dt>
        <dd className="font-medium text-slate-900 dark:text-slate-100">
          {selectedMode?.label}
        </dd>
        <dd className="mt-1 text-slate-600 dark:text-slate-400">
          {modeExampleLabel(mode)}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">Alcance</dt>
        <dd className="text-slate-700 dark:text-slate-300">
          {careers.length === 1
            ? careerLabel(careers[0])
            : selectedCareers.length === 0
              ? 'Todas las carreras permitidas'
              : selectedCareers.map((career) => career.code).join(', ')}
        </dd>
      </div>
    </dl>
  );

  return (
    <div className="space-y-4">
      <h2
        tabIndex={-1}
        className="text-lg font-semibold text-slate-900 outline-none dark:text-slate-100"
      >
        Configurar avance
      </h2>

      {configChangedNotice ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Cambiaste la configuración; vuelve a revisar los alumnos.
        </p>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="block max-w-sm space-y-2 text-sm">
            <span className="font-medium">Periodo escolar destino</span>
            <Select
              value={destinationId || null}
              onValueChange={(value) => onDestinationChange(value ?? '')}
            >
              <SelectTrigger
                aria-label="Periodo escolar destino"
                className="w-full"
              >
                <SelectValue placeholder="Selecciona un periodo">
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

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Qué ocurrió</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {MODE_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-lg border p-3 text-sm transition-colors',
                    mode === option.value
                      ? 'border-slate-900 bg-slate-50 dark:border-slate-100 dark:bg-slate-800/60'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-700',
                  )}
                >
                  <input
                    type="radio"
                    name="advance_mode"
                    value={option.value}
                    checked={mode === option.value}
                    onChange={() => onModeChange(option.value)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 space-y-0.5">
                    <span className="block font-medium">{option.label}</span>
                    <span className="block text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {option.hint}
                    </span>
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Ej. {modeExampleLabel(option.value)}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {careers.length === 1 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Carrera: <span className="font-medium">{careerLabel(careers[0])}</span>
            </p>
          ) : careers.length > 1 ? (
            <div className="max-w-lg space-y-2">
              <label htmlFor={careersInputId} className="text-sm font-medium">
                Carreras
                <span className="ml-1 font-normal text-slate-500">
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
                <ComboboxChips ref={careersAnchor} className="w-full">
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
                            value.length > 0 ? '' : 'Buscar carrera...'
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
          ) : null}

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button
              type="button"
              disabled={!destinationId || processing}
              onClick={onReview}
            >
              {processing ? 'Calculando…' : 'Revisar alumnos →'}
            </Button>
          </div>
        </section>

        {destinationId ? (
          <>
            <aside className="hidden space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 lg:sticky lg:top-6 lg:block dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Resumen
              </p>
              {summary}
              <p className="border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-500 dark:border-slate-800">
                Aplica a alumnos activos con cuatrimestre y periodo. Los casos
                puntuales van en Por archivo (CSV).
              </p>
            </aside>

            <Collapsible className="lg:hidden">
              <CollapsibleTrigger className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium dark:border-slate-800 dark:bg-slate-900/60">
                Resumen
                <ChevronDown className="size-4" aria-hidden="true" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                {summary}
              </CollapsibleContent>
            </Collapsible>
          </>
        ) : null}
      </div>
    </div>
  );
};
