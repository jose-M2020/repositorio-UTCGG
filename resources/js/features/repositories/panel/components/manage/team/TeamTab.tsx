import type {
  EligibleAdvisorOption,
  Repository,
} from '../../../../shared/types';
import { AcademicAdvisorCard } from './AcademicAdvisorCard';
import type { AssignAdvisorMode } from './AssignAdvisorSheet';
import { BusinessAdvisorCard } from './BusinessAdvisorCard';
import { CompanyCard } from './CompanyCard';
import { MembersCard } from './MembersCard';
import { ResponsibleCard } from './ResponsibleCard';
import { TeamSummary } from './TeamSummary';

type TeamTabProps = {
  repository: Repository;
  eligibleAdvisors: EligibleAdvisorOption[];
  advisorSheetMode: AssignAdvisorMode | null;
  onAdvisorSheetModeChange: (mode: AssignAdvisorMode | null) => void;
  businessSearchRequest: boolean;
  onBusinessSearchRequestHandled: () => void;
};

export const TeamTab = ({
  repository,
  eligibleAdvisors,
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
          {repository.business_advisor ? null : (
            <CompanyCard repository={repository} />
          )}
        </div>
      </div>
      <ResponsibleCard repository={repository} />
      <MembersCard repository={repository} />
    </div>
  );
};
