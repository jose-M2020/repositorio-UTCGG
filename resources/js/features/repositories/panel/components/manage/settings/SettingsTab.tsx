import type {
  Repository,
  RepositoryCareerOption,
  RepositoryLookups,
} from '../../../../shared/types';
import { useActiveSettingsSection } from '../../../hooks/useActiveSettingsSection';
import { ExtraCareersCard } from '../team/ExtraCareersCard';
import { AcademicSection } from './AcademicSection';
import { AcademicSummarySection } from './AcademicSummarySection';
import { DangerZoneSection } from './DangerZoneSection';
import { GeneralSection } from './GeneralSection';
import { SettingsNav } from './SettingsNav';
import { settingsSectionDomId } from '../../../constants/settingsSections';
import { VisibilitySection } from './VisibilitySection';

type SettingsTabProps = {
  repository: Repository;
  lookups: RepositoryLookups;
  careerOptions: RepositoryCareerOption[];
  /** Whether the Configuración tab is the visible one. */
  active: boolean;
};

export const SettingsTab = ({
  repository,
  lookups,
  careerOptions,
  active,
}: SettingsTabProps) => {
  const { current: currentSection, select: selectSection } =
    useActiveSettingsSection(active);

  return (
    <div className="grid gap-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:items-start">
      <SettingsNav current={currentSection} onSelect={selectSection} />

      <div className="min-w-0 space-y-6">
        <GeneralSection repository={repository} />
        {repository.can_edit_academic ? (
          <AcademicSection repository={repository} lookups={lookups} />
        ) : (
          <AcademicSummarySection repository={repository} />
        )}
        <section
          id={settingsSectionDomId('careers')}
          aria-label="Carreras adicionales"
          className="scroll-mt-24"
        >
          <ExtraCareersCard
            repository={repository}
            careerOptions={careerOptions}
          />
        </section>
        <VisibilitySection repository={repository} />
        <DangerZoneSection repository={repository} />
      </div>
    </div>
  );
};
