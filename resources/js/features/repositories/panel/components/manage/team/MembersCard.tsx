import { Form } from '@inertiajs/react';
import { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import {
  destroy as destroyMember,
  store as storeMember,
} from '@/actions/App/Http/Controllers/RepositoryMemberController';
import { UserSearchPicker, type SearchableUser } from '@/shared/components';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { formatUserName } from '@/shared/lib';
import type { Repository } from '../../../../shared/types';
import { initialsFromName, presentText } from '../format';

type MembersCardProps = {
  repository: Repository;
};

export const MembersCard = ({ repository }: MembersCardProps) => {
  const [selected, setSelected] = useState<SearchableUser[]>([]);
  const [adding, setAdding] = useState(false);
  const members = repository.users;

  const closeAdd = () => {
    setSelected([]);
    setAdding(false);
  };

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
          Solo alumnos. Los asesores académicos y empresariales no se agregan
          como miembros.
        </CardDescription>
        {!adding ? (
          <CardAction>
            <Button type="button" size="sm" onClick={() => setAdding(true)}>
              <UserPlus aria-hidden="true" />
              Agregar alumno
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        {adding ? (
          <Form
            {...storeMember.form(repository.slug)}
            className="space-y-3 rounded-lg border border-border bg-muted/30 p-3"
            onSuccess={closeAdd}
          >
            {({ errors, processing }) => (
              <>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Agregar alumnos
                  </p>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Cerrar"
                    onClick={closeAdd}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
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
                <div className="flex flex-wrap justify-end gap-2">
                  <Button type="button" variant="outline" onClick={closeAdd}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={processing || selected.length === 0}
                  >
                    {processing
                      ? 'Agregando…'
                      : selected.length > 1
                        ? `Agregar ${selected.length} alumnos`
                        : 'Agregar alumno'}
                  </Button>
                </div>
              </>
            )}
          </Form>
        ) : null}

        {members.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
            Sin alumnos en el equipo.
          </p>
        ) : (
          <>
            {/* Mobile: compact list */}
            <ul className="divide-y divide-border sm:hidden">
              {members.map((user) => {
                const name = formatUserName(user);
                const career = presentText(user.career_name);

                return (
                  <li
                    key={user.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {initialsFromName(name)}
                        </AvatarFallback>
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

            {/* Desktop: table */}
            <div className="hidden overflow-hidden rounded-lg border border-border sm:block">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Integrante</TableHead>
                    <TableHead>Correo electrónico</TableHead>
                    <TableHead>Carrera</TableHead>
                    <TableHead className="w-0 text-right">
                      <span className="sr-only">Acciones</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((user) => {
                    const name = formatUserName(user);
                    const career = presentText(user.career_name);

                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar size="sm">
                              <AvatarFallback>
                                {initialsFromName(name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="truncate font-medium">{name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {user.email}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {career ?? '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <ConfirmDeleteButton
                            form={destroyMember.form([
                              repository.slug,
                              user.id,
                            ])}
                            itemLabel={name}
                            triggerLabel="Quitar"
                            triggerSize="sm"
                            triggerVariant="ghost"
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
