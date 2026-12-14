import { Form } from '@inertiajs/react';
import {
  destroy as destroyAssignment,
  resend,
} from '@/actions/App/Http/Controllers/RepositoryBusinessAdvisorController';
import { Button } from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import type { CatalogAdvisorHit } from '../../../types/businessAdvisor';

type BusinessAdvisorAssignedCardProps = {
  repository: Repository;
  canAttach: boolean;
  canCreate: boolean;
  canViewContact: boolean;
  onOpenChange: (advisor: CatalogAdvisorHit) => void;
};

export const BusinessAdvisorAssignedCard = ({
  repository,
  canAttach,
  canCreate,
  canViewContact,
  onOpenChange,
}: BusinessAdvisorAssignedCardProps) => {
  const advisor = repository.business_advisor;

  if (!advisor) {
    return (
      <p className="text-sm text-muted-foreground">
        Sin asesor empresarial asignado.
      </p>
    );
  }

  return (
    <div className="space-y-3 rounded-lg bg-muted/40 px-3 py-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-medium text-foreground">{advisor.full_name}</p>
          <p className="text-muted-foreground">
            {advisor.job_title ?? 'Sin puesto'}
            {repository.company?.name ? ` · ${repository.company.name}` : ''}
          </p>
          {canViewContact ? (
            <p className="text-muted-foreground">
              {[advisor.email, advisor.phone].filter(Boolean).join(' · ') ||
                'Sin contacto'}
            </p>
          ) : null}
          <p className="text-[0.75rem] text-muted-foreground">
            Estado: {advisor.acceptance_status ?? 'pending'}
            {advisor.catalog_status
              ? ` · catalogo: ${advisor.catalog_status}`
              : ''}
          </p>
        </div>
        {canAttach && advisor.id != null ? (
          <div className="flex flex-wrap gap-2">
            <Form {...resend.form([repository.slug, advisor.id])}>
              {({ processing }) => (
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={processing}
                >
                  Reenviar confirmacion
                </Button>
              )}
            </Form>
            <Form {...destroyAssignment.form([repository.slug, advisor.id])}>
              {({ processing }) => (
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={processing}
                >
                  Liberar
                </Button>
              )}
            </Form>
            {advisor.business_advisor_id && canCreate ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  onOpenChange({
                    id: advisor.business_advisor_id!,
                    full_name: advisor.full_name ?? '',
                    job_title: advisor.job_title ?? null,
                    company_name: repository.company?.name ?? null,
                    email_masked: null,
                    affiliation_id: advisor.affiliation_id ?? null,
                  })
                }
              >
                Sus datos cambiaron
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};
