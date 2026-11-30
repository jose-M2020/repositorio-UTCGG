import { MonthCalendar } from '@/shared/components/MonthCalendar';
import type { TermBoundary } from '../../constants/termSlots';
import { makeAcademicPeriodCode } from '../../utils/academicPeriodCode';
import {
  isSelectableBoundaryMonth,
  monthFromAcademicPeriodCode,
  slotFromBoundaryMonth,
  yearFromAcademicPeriodCode,
} from '../../utils/termBoundary';

type AcademicTermBoundaryFieldProps = {
  id: string;
  name: string;
  label: string;
  /** `start` = Enero/Mayo/Septiembre; `end` = Abril/Agosto/Diciembre. */
  boundary: TermBoundary;
  value: string;
  onChange: (code: string) => void;
  error?: string;
  hint?: string;
  disabled?: boolean;
  fromYear?: number;
  toYear?: number;
};

export const AcademicTermBoundaryField = ({
  id,
  name,
  label,
  boundary,
  value,
  onChange,
  error,
  hint,
  disabled = false,
  fromYear = 2018,
  toYear = 2035,
}: AcademicTermBoundaryFieldProps) => {
  const selectedYear = yearFromAcademicPeriodCode(value);
  const selectedMonth = monthFromAcademicPeriodCode(value, boundary);

  const selected =
    selectedYear !== null && selectedMonth !== null
      ? { year: selectedYear, month: selectedMonth }
      : null;

  const handleSelect = ({ year, month }: { year: number; month: number }) => {
    const slot = slotFromBoundaryMonth(month, boundary);
    if (slot === null) {
      return;
    }

    onChange(makeAcademicPeriodCode(year, slot));
  };

  return (
    <fieldset className="min-w-0 space-y-3" disabled={disabled}>
      <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">
        {label}
      </legend>

      <input type="hidden" id={id} name={name} value={value} />

      <MonthCalendar
        selected={selected}
        onSelect={handleSelect}
        isMonthDisabled={(month) => !isSelectableBoundaryMonth(month, boundary)}
        fromYear={fromYear}
        toYear={toYear}
        disabled={disabled}
        aria-label={`${label}: meses de ${boundary === 'start' ? 'inicio' : 'fin'}`}
      />

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </fieldset>
  );
};
