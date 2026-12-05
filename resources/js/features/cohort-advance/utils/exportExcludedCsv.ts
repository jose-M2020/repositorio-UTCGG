import type { CohortPreviewRow } from '../types/api';

const CSV_HEADER =
  'student_number,current_term,academic_period_code,academic_status';

const escapeCsv = (value: string): string => {
  if (/[",\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }

  return value;
};

export const downloadExcludedStudentsCsv = (
  rows: CohortPreviewRow[],
  destinationPeriodCode: string,
): void => {
  const lines = [
    CSV_HEADER,
    ...rows.map((row) =>
      [
        escapeCsv(row.student_number ?? ''),
        String(row.current_term),
        escapeCsv(destinationPeriodCode),
        'active',
      ].join(','),
    ),
  ];

  const blob = new Blob([`${lines.join('\n')}\n`], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'cohort-advance-excluded.csv';
  anchor.click();
  URL.revokeObjectURL(url);
};

export const downloadFailedStudentsCsv = (
  failures: Array<{
    student_profile_id: number;
    full_name?: string;
    student_number?: string | null;
    message: string;
  }>,
): void => {
  const lines = [
    'student_profile_id,student_number,full_name,reason',
    ...failures.map((row) =>
      [
        String(row.student_profile_id),
        escapeCsv(row.student_number ?? ''),
        escapeCsv(row.full_name ?? ''),
        escapeCsv(row.message),
      ].join(','),
    ),
  ];

  const blob = new Blob([`${lines.join('\n')}\n`], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'cohort-advance-failures.csv';
  anchor.click();
  URL.revokeObjectURL(url);
};
