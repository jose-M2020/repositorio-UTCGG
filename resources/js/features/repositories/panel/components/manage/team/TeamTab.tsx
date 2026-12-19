import type { EligibleAdvisorOption, Repository, RepositoryCareerOption } from '../../../../shared/types';
import { AcademicAdvisorCard } from './AcademicAdvisorCard';
import type { AssignAdvisorMode } from './AssignAdvisorSheet';
import { BusinessAdvisorCard } from './BusinessAdvisorCard';
import { ExtraCareersCard } from './ExtraCareersCard';
import { MembersCard } from './MembersCard';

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
      <AcademicAdvisorCard
        repository={repository}
        eligibleAdvisors={eligibleAdvisors}
        sheetMode={advisorSheetMode}
        onSheetModeChange={onAdvisorSheetModeChange}
      />
      <BusinessAdvisorCard
        repository={repository}
        searchOpenRequest={businessSearchRequest}
        onSearchOpenRequestHandled={onBusinessSearchRequestHandled}
      />
      <MembersCard repository={repository} />
      <ExtraCareersCard repository={repository} careerOptions={careerOptions} />
    </div>
  );
};
