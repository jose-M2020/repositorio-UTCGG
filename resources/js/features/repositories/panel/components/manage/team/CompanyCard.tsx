import { Building2 } from 'lucide-react';
import {
  Badge,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { presentText } from '../format';

type CompanyCardProps = {
  repository: Repository;
};

export const CompanyCard = ({ repository }: CompanyCardProps) => {
  const company = repository.company;
  const name = presentText(company?.name);

  if (!company || !name) {
    return null;
  }

  const status = presentText(company.status_label);
  const facts = (
    [
      ['RFC', company.rfc],
      ['Sector', company.sector],
      ['Teléfono', company.phone],
      ['Correo', company.email],
      ['Dirección', company.address?.formatted],
    ] as Array<[string, string | null | undefined]>
  )
    .map(([label, value]) => [label, presentText(value)] as const)
    .filter((entry): entry is readonly [string, string] => entry[1] !== null);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="size-4 text-primary" aria-hidden="true" />
          {name}
        </CardTitle>
        <CardDescription>Empresa vinculada al repositorio.</CardDescription>
        {status ? (
          <CardAction>
            <Badge variant="outline">{status}</Badge>
          </CardAction>
        ) : null}
      </CardHeader>
      {facts.length > 0 ? (
        <CardContent>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className={
                  label === 'Dirección'
                    ? 'min-w-0 space-y-0.5 sm:col-span-2'
                    : 'min-w-0 space-y-0.5'
                }
              >
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-sm break-words text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      ) : null}
    </Card>
  );
};
