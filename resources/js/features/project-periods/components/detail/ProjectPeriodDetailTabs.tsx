import { useState } from 'react';
import { cn } from 'cn';
import type {
  CareerOption,
  DistributionAssignment,
  EligibleAdvisor,
  PeriodCapacity,
  PeriodCoverage,
  PeriodParticipant,
  ProjectPeriodItem,
} from '../../types';
import { ProjectPeriodAdvisorsSection } from './ProjectPeriodAdvisorsSection';
import { ProjectPeriodCoverageSection } from './ProjectPeriodCoverageSection';
import { ProjectPeriodDistributionSection } from './ProjectPeriodDistributionSection';
import { ProjectPeriodOverviewSection } from './ProjectPeriodOverviewSection';
import { ProjectPeriodParticipantsSection } from './ProjectPeriodParticipantsSection';

const PERIOD_DETAIL_SECTIONS = {
  SUMMARY: 'summary',
  PARTICIPANTS: 'participants',
  ADVISORS: 'advisors',
  DISTRIBUTION: 'distribution',
} as const;

type PeriodDetailSection =
  (typeof PERIOD_DETAIL_SECTIONS)[keyof typeof PERIOD_DETAIL_SECTIONS];

type ProjectPeriodDetailTabsProps = {
  period: ProjectPeriodItem;
  participants: PeriodParticipant[];
  capacities: PeriodCapacity[];
  eligibleAdvisors: EligibleAdvisor[];
  coverage: PeriodCoverage;
  careers: CareerOption[];
  canEdit: boolean;
  canManageCapacity: boolean;
  canDistribute: boolean;
  proposal: DistributionAssignment[];
  onPropose: () => void;
};

export const ProjectPeriodDetailTabs = ({
  period,
  participants,
  capacities,
  eligibleAdvisors,
  coverage,
  careers,
  canEdit,
  canManageCapacity,
  canDistribute,
  proposal,
  onPropose,
}: ProjectPeriodDetailTabsProps) => {
  const sectionItems = [
    {
      id: PERIOD_DETAIL_SECTIONS.SUMMARY,
      label: 'Resumen',
    },
    {
      id: PERIOD_DETAIL_SECTIONS.PARTICIPANTS,
      label: 'Participantes',
    },
    {
      id: PERIOD_DETAIL_SECTIONS.ADVISORS,
      label: 'Asesores',
    },
    ...(canDistribute
      ? [
          {
            id: PERIOD_DETAIL_SECTIONS.DISTRIBUTION,
            label: 'Reparto',
          } as const,
        ]
      : []),
  ];

  const [section, setSection] = useState<PeriodDetailSection>(
    PERIOD_DETAIL_SECTIONS.SUMMARY,
  );

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Secciones del periodo"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {sectionItems.map((item) => {
          const isActive = section === item.id;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`period-tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`period-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSection(item.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`period-panel-${PERIOD_DETAIL_SECTIONS.SUMMARY}`}
        aria-labelledby={`period-tab-${PERIOD_DETAIL_SECTIONS.SUMMARY}`}
        hidden={section !== PERIOD_DETAIL_SECTIONS.SUMMARY}
        className="space-y-6"
      >
        <ProjectPeriodOverviewSection period={period} />
        <ProjectPeriodCoverageSection coverage={coverage} />
      </div>

      <div
        role="tabpanel"
        id={`period-panel-${PERIOD_DETAIL_SECTIONS.PARTICIPANTS}`}
        aria-labelledby={`period-tab-${PERIOD_DETAIL_SECTIONS.PARTICIPANTS}`}
        hidden={section !== PERIOD_DETAIL_SECTIONS.PARTICIPANTS}
      >
        <ProjectPeriodParticipantsSection
          periodId={period.id}
          participants={participants}
          careers={careers}
          canEdit={canEdit}
        />
      </div>

      <div
        role="tabpanel"
        id={`period-panel-${PERIOD_DETAIL_SECTIONS.ADVISORS}`}
        aria-labelledby={`period-tab-${PERIOD_DETAIL_SECTIONS.ADVISORS}`}
        hidden={section !== PERIOD_DETAIL_SECTIONS.ADVISORS}
      >
        <ProjectPeriodAdvisorsSection
          periodId={period.id}
          eligibleAdvisors={eligibleAdvisors}
          capacities={capacities}
          canManageCapacity={canManageCapacity}
        />
      </div>

      {canDistribute ? (
        <div
          role="tabpanel"
          id={`period-panel-${PERIOD_DETAIL_SECTIONS.DISTRIBUTION}`}
          aria-labelledby={`period-tab-${PERIOD_DETAIL_SECTIONS.DISTRIBUTION}`}
          hidden={section !== PERIOD_DETAIL_SECTIONS.DISTRIBUTION}
        >
          <ProjectPeriodDistributionSection
            periodId={period.id}
            proposal={proposal}
            onPropose={onPropose}
          />
        </div>
      ) : null}
    </div>
  );
};
