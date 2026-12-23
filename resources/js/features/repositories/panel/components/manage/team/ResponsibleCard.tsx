import { destroy as destroyMember } from '@/actions/App/Http/Controllers/RepositoryMemberController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import {
  Avatar,
  AvatarFallback,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import { formatUserName } from '@/shared/lib';
import type { Repository } from '../../../../shared/types';
import { initialsFromName } from '../format';

type ResponsibleCardProps = {
  repository: Repository;
};

/** Staff members of the repository; academic users can't remove them (REP-R28). */
export const ResponsibleCard = ({ repository }: ResponsibleCardProps) => {
  const responsible = repository.users.filter((user) => user.is_responsible);

  if (responsible.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Responsable</CardTitle>
        <CardDescription>
          Personal a cargo del proyecto. No cuenta como alumno.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {responsible.map((user) => {
            const name = formatUserName(user);

            return (
              <li key={user.id} className="flex items-center gap-3 py-2">
                <Avatar size="sm">
                  <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                {repository.can_remove_responsible ? (
                  <ConfirmDeleteButton
                    form={destroyMember.form([repository.slug, user.id])}
                    itemLabel={name}
                    triggerLabel="Quitar"
                    triggerSize="sm"
                    triggerVariant="ghost"
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
};
