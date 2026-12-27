import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { DataTable } from '@/shared/components/dataTable';
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import type { Repository, RepositoryMember } from '../../../../shared/types';
import { createMembersColumns } from '../../../columns/members';
import { teamEligibility } from '../../../utils/teamEligibility';
import { AddMembersSheet } from './AddMembersSheet';

type MembersCardProps = {
  repository: Repository;
};

export const MembersCard = ({ repository }: MembersCardProps) => {
  const [adding, setAdding] = useState(false);
  const members = repository.users.filter((user) => !user.is_responsible);
  const columns = createMembersColumns(repository);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Alumnos participantes
          <Badge variant="outline" className="tabular-nums">
            {members.length}
          </Badge>
        </CardTitle>
        <CardDescription>
          {`${teamEligibility({
            openTeam: repository.has_open_team,
            hasPeriod: repository.project_period_id != null,
            careers: 'la carrera del repositorio o de sus carreras adicionales',
          })}.`}
          {repository.has_open_team
            ? ' Solo el titular o el responsable cambian el equipo.'
            : null}
        </CardDescription>
        {repository.can_manage_team ? (
          <CardAction>
            <Button
              type="button"
              size="sm"
              aria-label="Agregar alumnos"
              onClick={() => setAdding(true)}
            >
              <UserPlus aria-hidden="true" />
              Agregar
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        <DataTable<RepositoryMember>
          columns={columns}
          data={members}
          emptyText="Sin alumnos en el equipo."
          tableOptions={{ getRowId: (row) => String(row.id) }}
        />
      </CardContent>
      <AddMembersSheet
        repository={repository}
        open={adding}
        onOpenChange={setAdding}
      />
    </Card>
  );
};
