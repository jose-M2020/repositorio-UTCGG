import { Form, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { SearchIcon, UserPlusIcon } from 'lucide-react';
import {
  destroy as destroyAssignment,
  resend,
} from '@/actions/App/Http/Controllers/RepositoryBusinessAdvisorController';
import { AUTH_ABILITIES } from '@/features/auth';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import { show as privacyNotice } from '@/routes/privacy-notice';
import type { Repository } from '../../../../shared/types';
import { useBusinessAdvisorPanel } from '../../../hooks/useBusinessAdvisorPanel';
import { BusinessAdvisorAssignedCard } from './business-advisor/BusinessAdvisorAssignedCard';
import { daysUntil, formatDate, presentText } from '../format';
import { ConfirmSubmitButton } from '../ConfirmSubmitButton';
import { BusinessAdvisorSheet } from './BusinessAdvisorSheet';

type BusinessAdvisorCardProps = {
  repository: Repository;
  searchOpenRequest: boolean;
  onSearchOpenRequestHandled: () => void;
};

const expiryCopy = (expiresAt: string | null | undefined): string | null => {
  const days = daysUntil(expiresAt);

  if (days === null) {
    return null;
  }

  if (days < 0) {
    return 'La confirmación venció';
  }

  if (days === 0) {
    return 'La confirmación vence hoy';
  }

  return `Expira en ${days} días`;
};

export const BusinessAdvisorCard = ({
  repository,
  searchOpenRequest,
  onSearchOpenRequestHandled,
}: BusinessAdvisorCardProps) => {
  const { auth } = usePage().props;
  const canAttach = Boolean(auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_ATTACH]);
  const canSearch = Boolean(auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_SEARCH]);
  const canCreate = Boolean(auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_CREATE]);
  const canViewContact = Boolean(
    auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_VIEW_CONTACT],
  );
  const advisor = repository.business_advisor;
  const required = Boolean(repository.requires_business_advisor);
  const panel = useBusinessAdvisorPanel({
    repositorySlug: repository.slug,
    canSearch,
    canCreate,
  });

  useEffect(() => {
    if (!searchOpenRequest || !canAttach) {
      return;
    }

    // Opens the sheet from a banner action that lives outside this card.
    if (canSearch) {
      panel.openSearch();
    } else if (canCreate) {
      panel.openCreate();
    }

    onSearchOpenRequestHandled();
  }, [searchOpenRequest, canAttach, canSearch, canCreate]);

  if (!required && !advisor && !canAttach) {
    return null;
  }

  const acceptance = presentText(advisor?.acceptance_status_label);
  const companyStatus = presentText(repository.company?.status_label);
  const catalogStatus = presentText(advisor?.catalog_status_label);
  const confirmedVia = presentText(advisor?.confirmed_via_label);
  const confirmedAt =
    advisor?.acceptance_status === 'confirmed'
      ? formatDate(advisor.confirmed_at)
      : null;
  const expiry =
    advisor?.acceptance_status === 'pending'
      ? expiryCopy(advisor.confirmation_expires_at)
      : null;
  const advisorName = presentText(advisor?.full_name);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asesor empresarial</CardTitle>
        <CardDescription>
          Contacto externo de la empresa.
          {required ? ' Recomendado para este tipo de proyecto.' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {advisor && advisorName ? (
          <div className="space-y-3">
            <BusinessAdvisorAssignedCard
              repository={repository}
              canAttach={false}
              canCreate={false}
              canViewContact={canViewContact}
              onOpenChange={panel.openChange}
            />
            <div className="flex flex-wrap gap-1">
              {acceptance ? (
                <Badge variant="secondary">{acceptance}</Badge>
              ) : null}
              {companyStatus ? (
                <Badge variant="outline">{`Empresa · ${companyStatus}`}</Badge>
              ) : null}
              {catalogStatus ? (
                <Badge variant="outline">{`Catálogo · ${catalogStatus}`}</Badge>
              ) : null}
              {expiry ? <Badge variant="outline">{expiry}</Badge> : null}
              {confirmedAt ? (
                <Badge variant="outline">{`Confirmado ${confirmedAt}`}</Badge>
              ) : null}
              {advisor.acceptance_status === 'confirmed' && confirmedVia ? (
                <Badge variant="outline">{confirmedVia}</Badge>
              ) : null}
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
                      Reenviar confirmación
                    </Button>
                  )}
                </Form>
                <ConfirmSubmitButton
                  form={destroyAssignment.form([repository.slug, advisor.id])}
                  title={`¿Liberar a ${advisorName}?`}
                  description="El asesor empresarial deja de estar activo en este repositorio."
                  confirmLabel="Liberar"
                  triggerLabel="Liberar"
                />
                {advisor.business_advisor_id && canCreate ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      panel.openChange({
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
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Sin asesor empresarial asignado.
            </p>
            {canAttach ? (
              <div className="flex flex-wrap gap-2">
                {canSearch ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={panel.openSearch}
                  >
                    <SearchIcon aria-hidden="true" />
                    Buscar
                  </Button>
                ) : null}
                {canCreate ? (
                  <Button
                    type="button"
                    size="sm"
                    className="min-h-11"
                    onClick={panel.openCreate}
                  >
                    <UserPlusIcon aria-hidden="true" />
                    Registrar
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <p className="text-xs text-muted-foreground">
          Al registrar datos de contacto aplica el{' '}
          <Link
            href={privacyNotice.url()}
            className="underline underline-offset-4"
          >
            aviso de privacidad
          </Link>
          .
        </p>
      </CardFooter>
      {canAttach ? (
        <BusinessAdvisorSheet
          repository={repository}
          panel={panel}
          canSearch={canSearch}
          canCreate={canCreate}
        />
      ) : null}
    </Card>
  );
};
