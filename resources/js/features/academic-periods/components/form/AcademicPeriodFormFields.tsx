import { InputField } from '@/shared/components/form';
import type { AcademicPeriodFormValues } from '../../types';

type AcademicPeriodFormFieldsProps = {
  errors: Record<string, string>;
  defaults?: Partial<AcademicPeriodFormValues>;
  isEdit?: boolean;
};

export const AcademicPeriodFormFields = ({
  errors,
  defaults,
  isEdit = false,
}: AcademicPeriodFormFieldsProps) => {
  return (
    <div className="space-y-4">
      {!isEdit ? (
        <InputField
          id="code"
          name="code"
          label="Codigo"
          required
          defaultValue={defaults?.code}
          error={errors.code}
          hint="Formato AAAA-N: 1 Ene–Abr, 2 May–Ago, 3 Sep–Dic (ej. 2026-3)."
        />
      ) : null}

      <InputField
        id="name"
        name="name"
        label="Nombre"
        required
        defaultValue={defaults?.name}
        error={errors.name}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="starts_at"
          name="starts_at"
          label="Inicio"
          type="date"
          required
          defaultValue={defaults?.starts_at}
          error={errors.starts_at}
        />
        <InputField
          id="ends_at"
          name="ends_at"
          label="Fin"
          type="date"
          required
          defaultValue={defaults?.ends_at}
          error={errors.ends_at}
        />
      </div>
    </div>
  );
};
