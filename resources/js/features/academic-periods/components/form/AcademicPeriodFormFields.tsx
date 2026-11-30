import { useState } from 'react';
import { format } from 'date-fns';
import { es as dateFnsEs } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { es } from 'react-day-picker/locale';
import { InputField } from '@/shared/components/form';
import { Button } from '@/shared/components/ui';
import { Calendar } from '@/shared/components/ui/calendar';
import type { AcademicPeriodFormValues } from '../../types';
import type { TermSlot } from '../../constants/termSlots';
import {
  makeAcademicPeriodCode,
  nextTermSlot,
  parseAcademicPeriodCode,
  previousTermSlot,
} from '../../utils/academicPeriodCode';
import {
  defaultNameForCode,
  labelTermOrdinal,
} from '../../utils/academicPeriodLabels';
import { formatIsoDateLocal, parseIsoDateLocal } from '../../utils/isoDateLocal';
import {
  slotDateBoundsFromCode,
  slotFromCalendarMonth,
} from '../../utils/termBoundary';

type AcademicPeriodFormFieldsProps = {
  errors: Record<string, string>;
  defaults?: Partial<AcademicPeriodFormValues>;
  isEdit?: boolean;
  fromYear?: number;
  toYear?: number;
};

type SlotPointer = {
  year: number;
  slot: TermSlot;
};

const defaultSlotPointer = (): SlotPointer => {
  const now = new Date();
  const slot = slotFromCalendarMonth(now.getMonth()) ?? 1;

  return { year: now.getFullYear(), slot };
};

const pointerFromCode = (code: string): SlotPointer | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  return { year: parsed.year, slot: parsed.slot };
};

export const AcademicPeriodFormFields = ({
  errors,
  defaults,
  isEdit = false,
  fromYear = 2018,
  toYear = 2035,
}: AcademicPeriodFormFieldsProps) => {
  const initialPointer =
    pointerFromCode(defaults?.code ?? '') ?? defaultSlotPointer();

  const [pointer, setPointer] = useState<SlotPointer>(initialPointer);
  const [name, setName] = useState(
    () =>
      defaults?.name ??
      defaultNameForCode(
        makeAcademicPeriodCode(initialPointer.year, initialPointer.slot),
      ) ??
      '',
  );
  const [startsAtDate, setStartsAtDate] = useState<Date | undefined>(() =>
    defaults?.starts_at ? parseIsoDateLocal(defaults.starts_at) : undefined,
  );
  const [endsAtDate, setEndsAtDate] = useState<Date | undefined>(() =>
    defaults?.ends_at ? parseIsoDateLocal(defaults.ends_at) : undefined,
  );

  const code = makeAcademicPeriodCode(pointer.year, pointer.slot);
  const bounds = slotDateBoundsFromCode(code);
  const startsAt = startsAtDate ? formatIsoDateLocal(startsAtDate) : '';
  const endsAt = endsAtDate ? formatIsoDateLocal(endsAtDate) : '';
  const endMonth = bounds
    ? new Date(bounds.end.getFullYear(), bounds.end.getMonth(), 1)
    : undefined;

  const canGoPrev =
    !isEdit &&
    (pointer.year > fromYear || (pointer.year === fromYear && pointer.slot > 1));
  const canGoNext =
    !isEdit &&
    (pointer.year < toYear || (pointer.year === toYear && pointer.slot < 3));

  const applyPointer = (next: SlotPointer) => {
    setPointer(next);
    setName(
      defaultNameForCode(makeAcademicPeriodCode(next.year, next.slot)) ?? '',
    );
    setStartsAtDate(undefined);
    setEndsAtDate(undefined);
  };

  const handlePrevSlot = () => {
    if (!canGoPrev) {
      return;
    }
    applyPointer(previousTermSlot(pointer.year, pointer.slot));
  };

  const handleNextSlot = () => {
    if (!canGoNext) {
      return;
    }
    applyPointer(nextTermSlot(pointer.year, pointer.slot));
  };

  const handleStartsAtSelect = (date: Date | undefined) => {
    setStartsAtDate(date);
  };

  const handleEndsAtSelect = (date: Date | undefined) => {
    setEndsAtDate(date);
  };

  const slotTitle = `${labelTermOrdinal(pointer.slot)} ${pointer.year}`;

  return (
    <div className="space-y-4">
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="starts_at" value={startsAt} />
      <input type="hidden" name="ends_at" value={endsAt} />

      <fieldset className="min-w-0 space-y-3">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-2 py-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handlePrevSlot}
            disabled={!canGoPrev}
            aria-label="Cuatrimestre anterior"
          >
            <ChevronLeft aria-hidden="true" />
          </Button>

          <div className="min-w-0 text-center">
            <p className="text-sm font-semibold text-foreground">{slotTitle}</p>
            <p className="text-xs text-muted-foreground">Código {code}</p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleNextSlot}
            disabled={!canGoNext}
            aria-label="Cuatrimestre siguiente"
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>

        {errors.code ? (
          <p className="text-sm text-destructive" role="alert">
            {errors.code}
          </p>
        ) : null}
      </fieldset>

      <InputField
        id="name"
        name="name"
        label="Nombre"
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={errors.name}
      />

      {bounds && endMonth ? (
        <div className="space-y-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset className="min-w-0 space-y-2">
              <legend className="text-sm font-medium text-foreground">
                Fecha de inicio
              </legend>
              <Calendar
                key={`${code}-start`}
                mode="single"
                locale={es}
                selected={startsAtDate}
                onSelect={handleStartsAtSelect}
                defaultMonth={startsAtDate ?? bounds.start}
                startMonth={bounds.start}
                endMonth={bounds.end}
                disabled={[
                  { before: bounds.start, after: bounds.end },
                  ...(endsAtDate ? [{ after: endsAtDate }] : []),
                ]}
                className="w-full rounded-lg border border-border"
                classNames={{ root: 'w-full' }}
              />
              {errors.starts_at ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.starts_at}
                </p>
              ) : null}
            </fieldset>

            <fieldset className="min-w-0 space-y-2">
              <legend className="text-sm font-medium text-foreground">
                Fecha de fin
              </legend>
              <Calendar
                key={`${code}-end`}
                mode="single"
                locale={es}
                selected={endsAtDate}
                onSelect={handleEndsAtSelect}
                defaultMonth={endsAtDate ?? endMonth}
                startMonth={bounds.start}
                endMonth={bounds.end}
                disabled={[
                  { before: bounds.start, after: bounds.end },
                  ...(startsAtDate ? [{ before: startsAtDate }] : []),
                ]}
                className="w-full rounded-lg border border-border"
                classNames={{ root: 'w-full' }}
              />
              {errors.ends_at ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.ends_at}
                </p>
              ) : null}
            </fieldset>
          </div>

          {startsAtDate && endsAtDate ? (
            <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-foreground">
              Rango:{' '}
              <strong>
                {format(startsAtDate, 'd MMM yyyy', { locale: dateFnsEs })}
              </strong>
              {' → '}
              <strong>
                {format(endsAtDate, 'd MMM yyyy', { locale: dateFnsEs })}
              </strong>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
