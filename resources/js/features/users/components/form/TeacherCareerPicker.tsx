import { useId, useState } from 'react';
import { ComboboxField } from '@/shared/components/form';
import type { CareerOption } from '../../types';

type TeacherCareerPickerProps = {
  careers: CareerOption[];
  defaultSelectedIds?: number[];
  error?: string;
};

const careerLabel = (career: CareerOption) => `${career.code} — ${career.name}`;

export const TeacherCareerPicker = ({
  careers,
  defaultSelectedIds = [],
  error,
}: TeacherCareerPickerProps) => {
  const inputId = useId();
  const [selected, setSelected] = useState<CareerOption[]>(() =>
    careers.filter((career) => defaultSelectedIds.includes(career.id)),
  );

  const primaryCode = selected[0]?.code ?? '';

  return (
    <div className="space-y-2 sm:col-span-2">
      {selected.map((career, index) => (
        <span key={`career-payload-${career.id}`}>
          <input
            type="hidden"
            name={`careers[${index}][career_id]`}
            value={career.id}
          />
          <input
            type="hidden"
            name={`careers[${index}][position]`}
            value="teacher"
          />
        </span>
      ))}

      {primaryCode ? (
        <input type="hidden" name="career" value={primaryCode} />
      ) : null}

      <ComboboxField
        id={inputId}
        label="Carreras"
        hint="Selecciona una o más carreras donde imparte."
        error={error}
        items={careers}
        value={selected}
        onValueChange={setSelected}
        itemToStringLabel={careerLabel}
        itemToChipLabel={(career) => career.code}
        getItemKey={(career) => career.id}
        isItemEqualToValue={(a, b) => a.id === b.id}
        placeholder="Buscar carrera..."
        emptyText="No se encontraron carreras."
        chipsClassName="w-full"
      />

      {!error && selected.length === 0 ? (
        <p className="text-sm text-amber-700 dark:text-amber-400">
          Elige al menos una carrera.
        </p>
      ) : null}
    </div>
  );
};
