import type { ReactNode } from 'react';
import { Deferred } from '@inertiajs/react';
import { Badge, Skeleton } from '@/shared/components/ui';
import { UserStatusBadge } from '../../list/UserStatusBadge';
import type { AccountExtras, UserShowDetails } from '../../../types/show';

type AccountTabProps = {
  user: UserShowDetails;
  account?: AccountExtras;
};

const Definition = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div>
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="font-medium text-foreground">{value ?? '—'}</dd>
  </div>
);

export const AccountTab = ({ user, account }: AccountTabProps) => {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="space-y-4 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Contacto y datos personales</h2>
        <dl className="grid gap-4">
          <Definition
            label="Correo"
            value={
              <span className="inline-flex flex-wrap items-center gap-2">
                {user.email}
                <Badge variant="outline">
                  {user.email_verified_at ? 'Verificado' : 'Sin verificar'}
                </Badge>
              </span>
            }
          />
          <Definition label="Teléfono" value={user.phone} />
          <Deferred
            data="account"
            fallback={<Skeleton className="h-10 w-40" />}
          >
            <Definition
              label="CURP"
              value={
                account?.has_curp
                  ? (account.curp_masked ?? '••••')
                  : '—'
              }
            />
          </Deferred>
        </dl>
      </section>

      <section className="space-y-4 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Acceso</h2>
        <dl className="grid gap-4">
          <Definition
            label="Estado de cuenta"
            value={<UserStatusBadge status={user.status} />}
          />
          <Definition
            label="Roles"
            value={
              user.roles.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {user.roles.map((role) => (
                    <Badge
                      key={role.name}
                      variant="secondary"
                      title={role.name}
                    >
                      {role.label}
                    </Badge>
                  ))}
                </div>
              ) : (
                '—'
              )
            }
          />
          <Definition label="Último acceso" value={user.last_login_at} />
          <Definition label="Creado" value={user.created_at} />
          <Definition
            label="Debe cambiar contraseña"
            value={user.must_change_password ? 'Sí' : 'No'}
          />
        </dl>
      </section>
    </div>
  );
};
