import { Form, usePage } from '@inertiajs/react';
import { useEffect, useId, useState } from 'react';
import type {
  CohortAdvanceCareerOption,
  CohortAdvancePeriodOption,
  CohortPreviewResult,
} from '../types';
import { Button } from '@/shared/components/ui/button';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { cn } from 'cn';

type CohortAdvancePanelProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
};

type AdvanceMode = 'advance' | 'confirm';

const MODE_OPTIONS: Array<{
  value: AdvanceMode;
  label: string;
  hint: string;
  example: string;
}> = [
  {
    value: 'advance',
    label: 'Pasaron al siguiente',
    hint: 'Sube el cuatrimestre del plan y lo asocia al periodo destino.',
    example: '4.º → 5.º',
  },
  {
    value: 'confirm',
    label: 'Siguen en el mismo',
    hint: 'El número no cambia. Solo se actualiza el periodo escolar.',
    example: '4.º se queda en 4.º',
  },
];

export const CohortAdvancePanel = ({
  academicPeriods,
  careers,
}: CohortAdvancePanelProps) => {
  const { flash } = usePage().props as {
    flash?: { cohortPreview?: CohortPreviewResult; status?: string };
  };
  const [preview, setPreview] = useState<CohortPreviewResult | null>(
    flash?.cohortPreview ?? null,
  );

  useEffect(() => {
    if (flash?.cohortPreview) {
      setPreview(flash.cohortPreview);
    }
  }, [flash?.cohortPreview]);
  const [mode, setMode] = useState<AdvanceMode>('advance');
  const [destinationId, setDestinationId] = useState('');
  const [selectedCareers, setSelectedCareers] = useState<
    CohortAdvanceCareerOption[]
  >([]);
  const careersInputId = useId();
  const careersAnchor = useComboboxAnchor();

  const destination = academicPeriods.find(
    (period) => String(period.id) === destinationId,
  );
  const selectedMode = MODE_OPTIONS.find((option) => option.value === mode);

  const careerLabel = (career: CohortAdvanceCareerOption) =>
    `${career.code} — ${career.name}`;

  return (
    <div className="space-y-6">
      {flash?.status ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          {flash.status}
        </p>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="block max-w-sm space-y-2 text-sm">
            <span className="font-medium">Periodo escolar destino</span>
            <Select
              value={destinationId}
              onValueChange={(value) => setDestinationId(value ?? '')}
            >
              <SelectTrigger aria-label="Periodo escolar destino" className="w-full">
                <SelectValue placeholder="Seleccionar periodo" />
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
                    onChange={() => setMode(option.value)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 space-y-0.5">
                    <span className="block font-medium">{option.label}</span>
                    <span className="block text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {option.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {careers.length > 1 ? (
            <div className="max-w-lg space-y-2">
              <label
                htmlFor={careersInputId}
                className="text-sm font-medium"
              >
                Carreras
                <span className="ml-1 font-normal text-slate-500">
                  (vacío = todas las permitidas)
                </span>
              </label>
              <Combobox
                multiple
                items={careers}
                value={selectedCareers}
                onValueChange={setSelectedCareers}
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
                <ComboboxContent anchor={careersAnchor} className="w-(--anchor-width)">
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

          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Form
              action="/academic/cohort-advance"
              method="post"
              className="contents"
              onSuccess={(page) => {
                const nextFlash = (
                  page.props as { flash?: { cohortPreview?: CohortPreviewResult } }
                ).flash;
                if (nextFlash?.cohortPreview) {
                  setPreview(nextFlash.cohortPreview);
                }
              }}
            >
              <input
                type="hidden"
                name="destination_academic_period_id"
                value={destinationId}
              />
              <input type="hidden" name="mode" value={mode} />
              <input type="hidden" name="preview" value="1" />
              {selectedCareers.map((career) => (
                <input
                  key={`preview-${career.id}`}
                  type="hidden"
                  name="career_ids[]"
                  value={career.id}
                />
              ))}
              <Button type="submit" disabled={!destinationId}>
                Vista previa
              </Button>
            </Form>
            <Form action="/academic/cohort-advance" method="post" className="contents">
              <input
                type="hidden"
                name="destination_academic_period_id"
                value={destinationId}
              />
              <input type="hidden" name="mode" value={mode} />
              <input type="hidden" name="preview" value="0" />
            {selectedCareers.map((career) => (
              <input
                key={`apply-${career.id}`}
                type="hidden"
                name="career_ids[]"
                value={career.id}
              />
            ))}
              <Button type="submit" variant="outline" disabled={!preview || !destinationId}>
                Aplicar cambios
              </Button>
            </Form>
          </div>
        </section>

        <aside className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm lg:sticky lg:top-6 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Resumen
          </p>
          <dl className="space-y-3">
            <div>
              <dt className="text-xs text-slate-500">Periodo destino</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {destination ? `${destination.code} · ${destination.name}` : 'Sin elegir'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Efecto</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {selectedMode?.label}
              </dd>
              <dd className="mt-1 text-slate-600 dark:text-slate-400">
                {selectedMode?.example}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Alcance</dt>
              <dd className="text-slate-700 dark:text-slate-300">
                {selectedCareers.length === 0
                  ? 'Todas las carreras permitidas'
                  : selectedCareers.map((career) => career.code).join(', ')}
              </dd>
            </div>
          </dl>
          <p className="border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-500 dark:border-slate-800">
            Aplica a alumnos activos que ya tienen cuatrimestre y periodo. Los
            casos puntuales van en Por archivo (CSV).
          </p>
        </aside>
      </div>

      {preview ? (
        <section className="space-y-3" aria-label="Vista previa del avance">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Vista previa
            </h2>
            <p className="text-xs text-slate-500">
              Sin cuatrimestre o periodo: {preview.without_anchor} · Omitidos:{' '}
              {preview.skipped}
            </p>
          </div>
          {preview.rows.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
              Ningún alumno entra en este avance. Solo se listan alumnos activos
              que ya tienen plan de estudios, cuatrimestre y periodo escolar.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Alumno</TableHead>
                    <TableHead>Cuatrimestre</TableHead>
                    <TableHead>Acción</TableHead>
                    <TableHead>Límite de etapa</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.rows.map((row) => (
                    <TableRow key={row.student_profile_id}>
                      <TableCell>
                        {row.full_name}
                        {row.student_number ? ` (${row.student_number})` : ''}
                      </TableCell>
                      <TableCell>
                        {row.current_term} → {row.to_term}
                      </TableCell>
                      <TableCell>{row.action}</TableCell>
                      <TableCell>{row.at_stage_boundary ? 'Sí' : 'No'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
};
