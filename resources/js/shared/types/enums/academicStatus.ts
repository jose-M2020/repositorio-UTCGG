/**
 * Mirrors App\Enums\AcademicStatus.
 */
export const ACADEMIC_STATUS = {
  ACTIVE: 'active',
  TEMPORARY_LEAVE: 'temporary_leave',
  DROPPED: 'dropped',
  GRADUATED: 'graduated',
  TITLED: 'titled',
} as const;

export type AcademicStatus =
  (typeof ACADEMIC_STATUS)[keyof typeof ACADEMIC_STATUS];

export const isAcademicStatus = (value: string): value is AcademicStatus =>
  Object.values(ACADEMIC_STATUS).includes(value as AcademicStatus);

export const ACADEMIC_STATUS_LABELS: Record<AcademicStatus, string> = {
  active: 'Activo',
  temporary_leave: 'Baja temporal',
  dropped: 'Baja definitiva',
  graduated: 'Egresado',
  titled: 'Titulado',
};
