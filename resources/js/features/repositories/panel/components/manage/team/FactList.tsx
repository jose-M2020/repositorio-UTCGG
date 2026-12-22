import { cn } from 'cn';
import type { RepositoryCompany } from '../../../../shared/types';
import { presentText } from '../format';

export type Fact = {
  label: string;
  value: string | null | undefined;
  wide?: boolean;
};

type FactListProps = {
  facts: Fact[];
  /** Shown for empty values; without it they are skipped. */
  fallback?: string;
};

/** Label/value grid. */
export const FactList = ({ facts, fallback }: FactListProps) => {
  const present = facts
    .map((fact) => ({ ...fact, value: presentText(fact.value) }))
    .filter((fact) => fact.value !== null || fallback);

  if (present.length === 0) {
    return null;
  }

  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {present.map(({ label, value, wide }) => (
        <div
          key={label}
          className={cn('min-w-0 space-y-0.5', wide && 'sm:col-span-2')}
        >
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd
            className={cn(
              'text-sm break-words',
              value === null ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {value ?? fallback}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export const companyFacts = (company: RepositoryCompany): Fact[] => [
  { label: 'RFC', value: company.rfc },
  { label: 'Sector', value: company.sector },
  { label: 'Teléfono', value: company.phone },
  { label: 'Correo', value: company.email },
  { label: 'Dirección', value: company.address?.formatted, wide: true },
  { label: 'Notas', value: company.notes, wide: true },
];
