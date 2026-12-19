import { Form } from '@inertiajs/react';
import { useState } from 'react';
import {
  destroy as destroyMember,
  store as storeMember,
} from '@/actions/App/Http/Controllers/RepositoryMemberController';
import { UserSearchPicker, type SearchableUser } from '@/shared/components';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import {
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import { formatUserName } from '@/shared/lib';
import type { Repository } from '../../../../shared/types';
import { initialsFromName, presentText } from '../format';

type MembersCardProps = {
  repository: Repository;
};

export const MembersCard = ({ repository }: MembersCardProps) => {
  const [selected, setSelected] = useState<SearchableUser[]>([]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alumnos</CardTitle>
        <CardDescription>
          Solo alumnos. Los asesores no se agregan como miembros.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Form {...storeMember.form(repository.slug)} className="space-y-3">
          {({ errors, processing }) => (
            <>
              <UserSearchPicker
                mode="id"
                role="student"
                selected={selected}
                onChange={setSelected}
                max={8}
                label="Buscar alumnos"
                description="Escribe al menos 2 caracteres para buscar por nombre o correo."
              />
              {errors.user_ids ? (
                <p className="text-sm text-destructive">{errors.user_ids}</p>
              ) : null}
              <Button
                type="submit"
                className="min-h-11"
                disabled={processing || selected.length === 0}
              >
                Agregar alumno
              </Button>
            </>
          )}
        </Form>

        {repository.users.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin alumnos en el equipo.</p>
        ) : (
          <ul className="divide-y divide-border">
            {repository.users.map((user) => {
              const name = formatUserName(user);
              const career = presentText(user.career_name);

              return (
                <li key={user.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[user.email, career].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <ConfirmDeleteButton
                    form={destroyMember.form([repository.slug, user.id])}
                    itemLabel={name}
                    triggerLabel="Quitar"
                    triggerSize="sm"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};
