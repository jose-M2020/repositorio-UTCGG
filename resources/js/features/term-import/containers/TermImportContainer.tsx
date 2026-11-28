import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';

type ImportResult = {
  preview: boolean;
  accepted: number;
  rejected: Array<{ line: number; student_number: string; reason: string }>;
};

export const TermImportContainer = () => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);

  const csrfToken =
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';

  const postFile = async (preview: boolean) => {
    if (!file) {
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(
      preview ? '/academic/term-import/preview' : '/academic/term-import/apply',
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'X-CSRF-TOKEN': csrfToken,
        },
        body: formData,
        credentials: 'same-origin',
      },
    );

    const data = (await response.json()) as ImportResult;
    setResult(data);
    setLoading(false);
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
        'X-CSRF-TOKEN': csrfToken,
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
    <main className="page-container space-y-6 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Importar cuatrimestres (CSV)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Columnas: student_number, current_term, academic_period_code,
          academic_status (opcional).
        </p>
      </header>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <input
          type="file"
          accept=".csv,text/csv"
          aria-label="Archivo CSV"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={!file || loading} onClick={() => postFile(true)}>
            Vista previa
          </Button>
          <Button type="button" variant="default" disabled={!file || loading} onClick={() => postFile(false)}>
            Aplicar
          </Button>
          {result?.rejected.length ? (
            <Button type="button" variant="outline" onClick={handleDownloadRejections}>
              Descargar rechazos
            </Button>
          ) : null}
        </div>
      </section>

      {result ? (
        <section className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <p>Aceptados: {result.accepted}</p>
          <p>Rechazados: {result.rejected.length}</p>
          {result.rejected.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {result.rejected.map((row) => (
                <li key={`${row.line}-${row.student_number}`}>
                  Línea {row.line} ({row.student_number}): {row.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </main>
  );
};