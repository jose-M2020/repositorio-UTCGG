import { useState } from 'react';
import type { TermImportResult } from '../types/api';
import { Button } from '@/shared/components/ui/button';
import { readXsrfToken } from '@/shared/lib/csrf';

const COLUMNS = [
  { name: 'student_number', detail: 'Matrícula' },
  { name: 'current_term', detail: 'Cuatrimestre del plan' },
  { name: 'academic_period_code', detail: 'Código del periodo escolar' },
  { name: 'academic_status', detail: 'Opcional: active, temporary_leave, dropped' },
];

export const TermImportPanel = () => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<TermImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const postFile = async (preview: boolean) => {
    if (!file) {
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(
        preview ? '/academic/term-import/preview' : '/academic/term-import/apply',
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': readXsrfToken(),
          },
          body: formData,
          credentials: 'same-origin',
        },
      );

      if (!response.ok) {
        setError('No se pudo procesar el archivo. Revisa el formato e inténtalo de nuevo.');
        setLoading(false);
        return;
      }

      const data = (await response.json()) as TermImportResult;
      setResult(data);
    } catch {
      setError('Error de red al enviar el archivo.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadRejections = async () => {
    if (!result?.rejected.length) {
      return;
    }

    const response = await fetch('/academic/term-import/rejections', {
      method: 'POST',
      headers: {
        Accept: 'text/csv',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-XSRF-TOKEN': readXsrfToken(),
      },
      body: JSON.stringify({ rejections: result.rejected }),
      credentials: 'same-origin',
    });

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'import-rejections.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-1">
            <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Archivo CSV
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Fija cuatrimestre y periodo por matrícula. Sirve para correcciones
              y para quienes no van con el avance masivo.
            </p>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm dark:border-slate-700 dark:bg-slate-950/40">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {file ? file.name : 'Elegir archivo .csv'}
            </span>
            <span className="text-xs text-slate-500">Máximo 5 000 filas</span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              aria-label="Archivo CSV de cuatrimestres"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={!file || loading} onClick={() => postFile(true)}>
              Vista previa
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!file || loading}
              onClick={() => postFile(false)}
            >
              Aplicar
            </Button>
          </div>
          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          ) : null}
        </section>

        <aside className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm lg:sticky lg:top-6 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Columnas
          </p>
          <ul className="space-y-2">
            {COLUMNS.map((column) => (
              <li key={column.name}>
                <code className="text-xs text-slate-800 dark:text-slate-200">
                  {column.name}
                </code>
                <p className="text-xs text-slate-500">{column.detail}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {result ? (
        <section
          className="space-y-3 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p>
              Aceptados: <span className="font-medium">{result.accepted}</span>
              <span className="mx-2 text-slate-300">·</span>
              Rechazados:{' '}
              <span className="font-medium">{result.rejected.length}</span>
            </p>
            {result.rejected.length > 0 ? (
              <Button type="button" variant="outline" onClick={handleDownloadRejections}>
                Descargar rechazos
              </Button>
            ) : null}
          </div>
          {result.rejected.length > 0 ? (
            <ul className="max-h-64 space-y-1 overflow-auto text-sm">
              {result.rejected.map((row) => (
                <li key={`${row.line}-${row.student_number}`}>
                  Línea {row.line} ({row.student_number}): {row.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </div>
  );
};
