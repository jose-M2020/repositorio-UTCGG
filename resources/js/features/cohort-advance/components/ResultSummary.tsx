import { Button } from '@/shared/components/ui/button';
import type { CohortApplyResult } from '../types/api';
import { downloadFailedStudentsCsv } from '../utils/exportExcludedCsv';

type ResultSummaryProps = {
  result: CohortApplyResult;
  onReset: () => void;
};

export const ResultSummary = ({ result, onReset }: ResultSummaryProps) => {
  const failures = (result.errors ?? []).map((error) => {
    const row = result.rows.find(
      (item) => item.student_profile_id === error.student_profile_id,
    );

    return {
      student_profile_id: error.student_profile_id,
      full_name: row?.full_name,
      student_number: row?.student_number,
      message: error.message,
    };
  });

  const applied = result.processed;
  const failed = failures.length;
  const isPartial = applied > 0 && failed > 0;
  const isTotalFailure = applied === 0 && failed > 0;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h2
        tabIndex={-1}
        className="text-lg font-semibold text-slate-900 outline-none dark:text-slate-100"
      >
        Resultado del avance
      </h2>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          {isTotalFailure
            ? 'No se pudo aplicar el avance a ningún alumno seleccionado.'
            : isPartial
              ? 'El avance terminó con resultado parcial.'
              : applied === 1
                ? 'Se actualizó 1 alumno.'
                : `Se actualizaron ${applied} alumnos.`}
        </p>

        <dl className="grid grid-cols-3 gap-3 text-center text-sm">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950/40">
            <dt className="text-xs text-slate-500">Aplicados</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{applied}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950/40">
            <dt className="text-xs text-slate-500">Fallidos</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{failed}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950/40">
            <dt className="text-xs text-slate-500">Omitidos</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">
              {result.skipped}
            </dd>
          </div>
        </dl>

        {failures.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Detalle de fallidos</p>
            <ul className="max-h-48 space-y-2 overflow-y-auto text-sm">
              {failures.map((failure) => (
                <li
                  key={failure.student_profile_id}
                  className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700"
                >
                  <p className="font-medium">
                    {failure.full_name ?? `Alumno #${failure.student_profile_id}`}
                  </p>
                  <p className="text-xs text-slate-500">
                    {failure.student_number ?? 'Sin matrícula'}
                  </p>
                  <p className="mt-1 text-xs text-red-700 dark:text-red-300">
                    {failure.message}
                  </p>
                </li>
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => downloadFailedStudentsCsv(failures)}
            >
              Descargar reporte CSV
            </Button>
          </div>
        ) : null}
      </section>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={onReset}>
          Hacer otro avance
        </Button>
      </div>
    </div>
  );
};
