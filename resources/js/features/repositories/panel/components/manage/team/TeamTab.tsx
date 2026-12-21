import type {
  EligibleAdvisorOption,
  Repository,
  RepositoryCareerOption,
} from '../../../../shared/types';
import { AcademicAdvisorCard } from './AcademicAdvisorCard';
import type { AssignAdvisorMode } from './AssignAdvisorSheet';
import { BusinessAdvisorCard } from './BusinessAdvisorCard';
import { CompanyCard } from './CompanyCard';
import { ExtraCareersCard } from './ExtraCareersCard';
import { MembersCard } from './MembersCard';
import { TeamSummary } from './TeamSummary';

type TeamTabProps = {
  repository: Repository;
  eligibleAdvisors: EligibleAdvisorOption[];
  careerOptions: RepositoryCareerOption[];
  advisorSheetMode: AssignAdvisorMode | null;
  onAdvisorSheetModeChange: (mode: AssignAdvisorMode | null) => void;
  businessSearchRequest: boolean;
  onBusinessSearchRequestHandled: () => void;
};

export const TeamTab = ({
  repository,
  eligibleAdvisors,
  careerOptions,
  advisorSheetMode,
  onAdvisorSheetModeChange,
  businessSearchRequest,
  onBusinessSearchRequestHandled,
}: TeamTabProps) => {
  return (
    <div className="space-y-4">
      <TeamSummary repository={repository} />
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <AcademicAdvisorCard
          repository={repository}
          eligibleAdvisors={eligibleAdvisors}
          sheetMode={advisorSheetMode}
          onSheetModeChange={onAdvisorSheetModeChange}
        />
        <div className="space-y-4">
          <BusinessAdvisorCard
            repository={repository}
            searchOpenRequest={businessSearchRequest}
            onSearchOpenRequestHandled={onBusinessSearchRequestHandled}
          />
          <CompanyCard repository={repository} />
        </div>
      </div>
      <MembersCard repository={repository} />
      <ExtraCareersCard repository={repository} careerOptions={careerOptions} />
    </div>
  );
};
