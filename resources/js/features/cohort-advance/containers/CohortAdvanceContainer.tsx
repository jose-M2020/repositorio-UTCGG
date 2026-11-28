import { Form, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type {
  CohortAdvanceCareerOption,
  CohortAdvancePeriodOption,
  CohortPreviewResult,
} from '../types';
import { Button } from '@/shared/components/ui/button';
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

type CohortAdvancePageProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
};

export const CohortAdvanceContainer = ({
  academicPeriods,
  careers,
}: CohortAdvancePageProps) => {
  const { flash } = usePage().props as {
    flash?: { cohortPreview?: CohortPreviewResult; status?: string };
  };
  const [preview, setPreview] = useState<CohortPreviewResult | null>(
    flash?.cohortPreview ?? null,
  );
  const [mode, setMode] = useState<'advance' | 'confirm'>('advance');
  const [destinationId, setDestinationId] = useState<string>('');

  return (
    <main className="page-container space-y-6 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Avance de cohorte
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Vista previa y confirmación de avance o ancla de cuatrimestre.
        </p>
      </header>

      {flash?.status ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {flash.status}
        </p>
      ) : null}

      <form
        id="cohort-advance-form"
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span className="font-medium">Periodo escolar destino</span>
            <Select
              value={destinationId}
              onValueChange={setDestinationId}
            >
              <SelectTrigger aria-label="Periodo escolar destino">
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
            <input type="hidden" name="destination_academic_period_id" value={destinationId} form="cohort-advance-form" />
          </label>

          <label className="space-y-2 text-sm">
            <span className="font-medium">Modo</span>
            <Select
              value={mode}
              onValueChange={(value) => setMode(value as 'advance' | 'confirm')}
            >
              <SelectTrigger aria-label="Modo de avance">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="advance">Avanzar cuatrimestre</SelectItem>
                <SelectItem value="confirm">Confirmar ancla</SelectItem>
              </SelectContent>
            </Select>
            <input type="hidden" name="mode" value={mode} form="cohort-advance-form" />
          </label>
        </div>

        {careers.length > 1 ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Carreras (opcional)</legend>
            <div className="flex flex-wrap gap-3">
              {careers.map((career) => (
                <label key={career.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="career_ids[]" value={career.id} form="cohort-advance-form" />
                  {career.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Form
            action="/academic/cohort-advance"
            method="post"
            className="contents"
            onSuccess={(page) => {
              const nextFlash = (page.props as { flash?: { cohortPreview?: CohortPreviewResult } }).flash;
              if (nextFlash?.cohortPreview) {
                setPreview(nextFlash.cohortPreview);
              }
            }}
          >
            <input type="hidden" name="destination_academic_period_id" value={destinationId} />
            <input type="hidden" name="mode" value={mode} />
            <input type="hidden" name="preview" value="1" />
            {careers.map((career) => (
              <input key={career.id} type="hidden" name="career_ids[]" value={career.id} />
            ))}
            <Button type="submit">Vista previa</Button>
          </Form>
          <Form action="/academic/cohort-advance" method="post" className="contents">
            <input type="hidden" name="destination_academic_period_id" value={destinationId} />
            <input type="hidden" name="mode" value={mode} />
            <input type="hidden" name="preview" value="0" />
            {careers.map((career) => (
              <input key={`apply-${career.id}`} type="hidden" name="career_ids[]" value={career.id} />
            ))}
            <Button type="submit" variant="default" disabled={!preview}>
              Confirmar aplicación
            </Button>
          </Form>
        </div>
      </form>

      {preview ? (
        <section className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sin ancla: {preview.without_anchor} · Omitidos: {preview.skipped}
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alumno</TableHead>
                <TableHead>Cuatrimestre</TableHead>
                <TableHead>Acción</TableHead>
                <TableHead>Límite etapa</TableHead>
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
                  <TableCell>
                    {row.at_stage_boundary ? 'Sí' : 'No'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      ) : null}
    </main>
  );
};