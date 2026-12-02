import { Form, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
  close,
  index,
  open,
  proposeDistribution,
} from '@/actions/App/Http/Controllers/ProjectPeriodController';
import { AUTH_ABILITIES } from '@/features/auth';
import { Button } from '@/shared/components/ui';
import { ProjectPeriodDetailTabs } from '../components/detail/ProjectPeriodDetailTabs';
import { ProjectPeriodStatusBadge } from '../components/detail/ProjectPeriodStatusBadge';
import { ProjectPeriodFormDialog } from '../components/form/ProjectPeriodFormDialog';
import type {
  AcademicPeriodOption,
  CareerOption,
  DistributionAssignment,
  EligibleAdvisor,
  PeriodCapacity,
  PeriodCoverage,
  PeriodParticipant,
  ProjectPeriodItem,
  ProjectTypeOption,
} from '../types';

type ProjectPeriodShowContainerProps = {
  period: ProjectPeriodItem;
  participants: PeriodParticipant[];
  capacities: PeriodCapacity[];
  eligibleAdvisors: EligibleAdvisor[];
  coverage: PeriodCoverage;
  careers: CareerOption[];
  academicPeriods: AcademicPeriodOption[];
  defaultAdvisorCapacity: number;
};

export const ProjectPeriodShowContainer = ({
  period,
  participants,
  capacities,
  eligibleAdvisors,
  coverage,
  careers,
  academicPeriods,
  defaultAdvisorCapacity,
}: ProjectPeriodShowContainerProps) => {
  const { auth, flash } = usePage().props;
  const canEdit = auth.abilities[AUTH_ABILITIES.PROJECT_PERIODS_EDIT];
  const canManageCapacity =
    auth.abilities[AUTH_ABILITIES.ADVISORS_CAPACITY_MANAGE];
  const canDistribute = auth.abilities[AUTH_ABILITIES.ADVISORS_DISTRIBUTE];

  const [proposal, setProposal] = useState<DistributionAssignment[]>(
    (flash.distribution_proposal as DistributionAssignment[] | undefined) ?? [],
  );

  const handlePropose = () => {
    router.post(
      proposeDistribution.url(period.id),
      {},
      {
        preserveScroll: true,
        onSuccess: (page) => {
          const next =
            (
              page.props.flash as {
                distribution_proposal?: DistributionAssignment[];
              }
            )?.distribution_proposal ?? [];
          setProposal(next);
        },
      },
    );
  };

  return (
    <main className="page-container space-y-6 py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">
              {period.display_name}
            </h1>
            <ProjectPeriodStatusBadge
              status={period.status}
              label={period.status_label}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {period.project_type}
            {period.academic_period
              ? ` · ${period.academic_period_code ?? period.academic_period}`
              : ''}
            {' · '}
            {period.effective_starts_at ?? '—'} —{' '}
            {period.effective_ends_at ?? '—'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            render={<Link href={index.url()} />}
          >
            Volver
          </Button>
          {canEdit ? (
            <ProjectPeriodFormDialog
              mode="edit"
              period={period}
              projectTypes={
                [
                  {
                    id: period.project_type_id,
                    code: period.project_type_code ?? '',
                    name: period.project_type ?? '',
                  },
                ] satisfies ProjectTypeOption[]
              }
              academicPeriods={academicPeriods}
              defaultAdvisorCapacity={defaultAdvisorCapacity}
              trigger={<Button type="button" variant="outline" />}
              triggerContent="Editar"
            />
          ) : null}
          {canEdit && period.status === 'draft' ? (
            <Form {...open.form(period.id)}>
              {({ processing }) => (
                <Button type="submit" disabled={processing}>
                  Abrir periodo
                </Button>
              )}
            </Form>
          ) : null}
          {canEdit && period.status === 'open' ? (
            <Form {...close.form(period.id)}>
              {({ processing }) => (
                <Button type="submit" variant="outline" disabled={processing}>
                  Cerrar periodo
                </Button>
              )}
            </Form>
          ) : null}
        </div>
      </header>

      {flash.status ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          {flash.status}
        </p>
      ) : null}
      {flash.error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {flash.error}
        </p>
      ) : null}

      <ProjectPeriodDetailTabs
        period={period}
        participants={participants}
        capacities={capacities}
        eligibleAdvisors={eligibleAdvisors}
        coverage={coverage}
        careers={careers}
        canEdit={canEdit}
        canManageCapacity={canManageCapacity}
        canDistribute={canDistribute}
        proposal={proposal}
        onPropose={handlePropose}
      />
    </main>
  );
};
