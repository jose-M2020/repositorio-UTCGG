import { router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  destroy as destroyAssignment,
  resend,
} from '@/actions/App/Http/Controllers/RepositoryBusinessAdvisorController';
import { AUTH_ABILITIES } from '@/features/auth';
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { useBusinessAdvisorPanel } from '../../../hooks/useBusinessAdvisorPanel';
import { BusinessAdvisorDetailsSheet } from './business-advisor/BusinessAdvisorDetailsSheet';
import { BusinessAdvisorRow } from './business-advisor/BusinessAdvisorRow';
import { PrivacyNote } from './business-advisor/PrivacyNote';
import { presentText } from '../format';
import { ConfirmSubmitDialog } from '../ConfirmSubmitButton';
import { createBusinessAdvisorHistoryColumns } from '../../../columns/businessAdvisorHistory';
import { BusinessAdvisorSheet } from './BusinessAdvisorSheet';
import { HistoryDialog } from './HistoryDialog';

type BusinessAdvisorCardProps = {
  repository: Repository;
  searchOpenRequest: boolean;
  onSearchOpenRequestHandled: () => void;
};

export const BusinessAdvisorCard = ({
  repository,
  searchOpenRequest,
  onSearchOpenRequestHandled,
}: BusinessAdvisorCardProps) => {
  const { auth } = usePage().props;
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [releaseOpen, setReleaseOpen] = useState(false);
  const canAttach = Boolean(
    repository.can_manage &&
    auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_ATTACH],
  );
  const canSearch = Boolean(
    auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_SEARCH],
  );
  const canCreate = Boolean(
    auth.abilities[AUTH_ABILITIES.BUSINESS_ADVISORS_CREATE],
  );
  const canViewContact = Boolean(
    repository.can_view_contact &&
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

  const advisorName = presentText(advisor?.full_name) ?? 'el asesor';
  const assignmentId = advisor?.id ?? null;
  const canManage = canAttach && assignmentId !== null;
  // Opens the drawer on "Buscar"; "Registrar nuevo" is a tab inside it.
  const openAdd = canSearch ? panel.openSearch : panel.openCreate;
  const canAdd = canAttach && !advisor && (canSearch || canCreate);

  const resendConfirmation = () => {
    if (assignmentId !== null) {
      router.visit(resend([repository.slug, assignmentId]), {
        preserveScroll: true,
      });
    }
  };

  const openChange = () => {
    if (!advisor?.business_advisor_id) {
      return;
    }

    panel.openChange({
      id: advisor.business_advisor_id,
      full_name: advisor.full_name ?? '',
      job_title: advisor.job_title ?? null,
      company_name: repository.company?.name ?? null,
      email_masked: null,
      affiliation_id: advisor.affiliation_id ?? null,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asesor empresarial</CardTitle>
        <CardDescription>
          Contacto externo de la empresa.
          {required ? ' Recomendado para este tipo de proyecto.' : ''}
        </CardDescription>
        <CardAction className="flex flex-wrap items-center justify-end gap-1">
          <HistoryDialog
            title="Historial de asesores empresariales"
            description="Asignaciones del repositorio, incluidas las liberadas."
            data={repository.business_advisor_history ?? []}
            columns={createBusinessAdvisorHistoryColumns()}
          />
          {canAdd ? (
            <Button
              type="button"
              size="sm"
              aria-label="Agregar asesor empresarial"
              onClick={openAdd}
            >
              <Plus aria-hidden="true" />
              Agregar
            </Button>
          ) : null}
        </CardAction>
      </CardHeader>
      <CardContent>
        {advisor ? (
          <BusinessAdvisorRow
            advisor={advisor}
            companyName={repository.company?.name}
            onDetails={() => setDetailsOpen(true)}
            onResend={
              canManage && advisor.acceptance_status === 'pending'
                ? resendConfirmation
                : null
            }
            onChange={
              canManage && canCreate && advisor.business_advisor_id
                ? openChange
                : null
            }
            onRelease={canManage ? () => setReleaseOpen(true) : null}
          />
        ) : (
          <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
            Sin asesor empresarial asignado.
          </p>
        )}
      </CardContent>
      <CardFooter>
        <PrivacyNote />
      </CardFooter>

      <BusinessAdvisorDetailsSheet
        repository={repository}
        canViewContact={canViewContact}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />

      {assignmentId !== null ? (
        <ConfirmSubmitDialog
          open={releaseOpen}
          onOpenChange={setReleaseOpen}
          form={destroyAssignment.form([repository.slug, assignmentId])}
          title={`¿Liberar a ${advisorName}?`}
          description="La asignación queda en el historial. El asesor empresarial deja de estar activo en este repositorio."
          confirmLabel="Liberar"
        />
      ) : null}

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
