import type { ReactNode } from 'react';
import { InputField, TextareaField } from '@/shared/components/form';

type NewCompanyFieldsProps = {
  name: string;
  onNameChange: (value: string) => void;
  rfc: string;
  onRfcChange: (value: string) => void;
  errors: Partial<Record<string, string>>;
  /** Shown under name and RFC, e.g. similar companies. */
  afterName?: ReactNode;
};

type Field = {
  path: string;
  label: string;
  type?: string;
  required?: boolean;
  wide?: boolean;
};

const CONTACT_FIELDS: Field[] = [
  { path: 'company.phone', label: 'Teléfono' },
  { path: 'company.email', label: 'Correo', type: 'email' },
];

const ADDRESS_FIELDS: Field[] = [
  {
    path: 'company.address.street_line',
    label: 'Calle y número',
    required: true,
    wide: true,
  },
  { path: 'company.address.neighborhood', label: 'Colonia' },
  {
    path: 'company.address.postal_code',
    label: 'Código postal',
    required: true,
  },
  { path: 'company.address.city', label: 'Ciudad o municipio', required: true },
  { path: 'company.address.state', label: 'Estado', required: true },
];

const Subheading = ({ title, hint }: { title: string; hint?: string }) => (
  <p className="pt-1 text-xs font-medium text-muted-foreground sm:col-span-2">
    {title}
    {hint ? <span className="font-normal"> · {hint}</span> : null}
  </p>
);

const renderFields = (
  fields: Field[],
  errors: Partial<Record<string, string>>,
) =>
  fields.map(({ path, label, type, required, wide }) => (
    <InputField
      key={path}
      id={path.replace(/\./g, '_')}
      name={path.replace(/\.(\w+)/g, '[$1]')}
      label={label}
      type={type}
      required={required}
      fieldClassName={wide ? 'sm:col-span-2' : undefined}
      error={errors[path]}
    />
  ));

/** Every field of a company that is not in the catalog yet (BA-R28). */
export const NewCompanyFields = ({
  name,
  onNameChange,
  rfc,
  onRfcChange,
  errors,
  afterName,
}: NewCompanyFieldsProps) => (
  <div className="grid gap-3 sm:grid-cols-2">
    <InputField
      id="company_name"
      name="company[name]"
      label="Nombre de la empresa"
      required
      value={name}
      onChange={(event) => onNameChange(event.target.value)}
      error={errors['company.name']}
    />
    <InputField
      id="company_rfc"
      name="company[rfc]"
      label="RFC (opcional)"
      value={rfc}
      onChange={(event) => onRfcChange(event.target.value)}
      error={errors['company.rfc']}
    />
    {afterName ? <div className="sm:col-span-2">{afterName}</div> : null}
    <InputField
      id="company_sector"
      name="company[sector]"
      label="Sector o giro"
      required
      fieldClassName="sm:col-span-2"
      error={errors['company.sector']}
    />
    <Subheading title="Contacto de la empresa" hint="teléfono o correo" />
    {renderFields(CONTACT_FIELDS, errors)}
    <Subheading title="Dirección" />
    {renderFields(ADDRESS_FIELDS, errors)}
    <TextareaField
      id="company_notes"
      name="company[notes]"
      label="Notas de la empresa (opcional)"
      rows={2}
      fieldClassName="sm:col-span-2"
      error={errors['company.notes']}
    />
  </div>
);
