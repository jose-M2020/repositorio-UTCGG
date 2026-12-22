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
import { companyFacts, FactList } from './FactList';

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
      <CardContent>
        <FactList facts={companyFacts(company)} />
      </CardContent>
    </Card>
  );
};
