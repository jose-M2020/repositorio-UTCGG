import type {
  Repository,
  RepositoryCareerOption,
  RepositoryLookups,
} from '../../../../shared/types';
import { useActiveSettingsSection } from '../../../hooks/useActiveSettingsSection';
import { useSettingsSectionFocus } from '../../../hooks/useSettingsSectionFocus';
import { ExtraCareersCard } from '../team/ExtraCareersCard';
import { AcademicSection } from './AcademicSection';
import { DangerZoneSection } from './DangerZoneSection';
import { GeneralSection } from './GeneralSection';
import { SettingsNav } from './SettingsNav';
import {
  settingsSectionDomId,
  type SettingsSectionId,
} from './settingsSections';
import { VisibilitySection } from './VisibilitySection';

type SettingsTabProps = {
  repository: Repository;
  lookups: RepositoryLookups;
  careerOptions: RepositoryCareerOption[];
  /** Whether the Configuración tab is the visible one. */
  active: boolean;
  /** Section to scroll to (e.g. from the header's "Editar datos"). */
  focusSection: SettingsSectionId | null;
  onFocusHandled: () => void;
};

export const SettingsTab = ({
  repository,
  lookups,
  careerOptions,
  active,
  focusSection,
  onFocusHandled,
}: SettingsTabProps) => {
  const { current: currentSection, select: selectSection } =
    useActiveSettingsSection(active);
  const focusGeneral = useSettingsSectionFocus({
    active,
    focusSection,
    onFocusHandled,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:items-start">
      <SettingsNav current={currentSection} onSelect={selectSection} />

      <div className="min-w-0 space-y-6">
        <GeneralSection repository={repository} autoFocus={focusGeneral} />
        <AcademicSection repository={repository} lookups={lookups} />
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
