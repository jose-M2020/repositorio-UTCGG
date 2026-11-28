import HomeController from './HomeController'
import PrivacyNoticeController from './PrivacyNoticeController'
import UserController from './UserController'
import StudentLifecycleController from './StudentLifecycleController'
import RoleController from './RoleController'
import CareerController from './CareerController'
import CurriculumController from './CurriculumController'
import CurriculumStageController from './CurriculumStageController'
import CurriculumRequirementController from './CurriculumRequirementController'
import ProjectTypeController from './ProjectTypeController'
import EducationLevelController from './EducationLevelController'
import AcademicPeriodController from './AcademicPeriodController'
import CohortAdvanceController from './CohortAdvanceController'
import StudentTermImportController from './StudentTermImportController'
import AcademicCalendarController from './AcademicCalendarController'
import ProjectPeriodController from './ProjectPeriodController'
import ProjectPeriodParticipantController from './ProjectPeriodParticipantController'
import AdvisorCapacityController from './AdvisorCapacityController'
import RepositoryAdvisorController from './RepositoryAdvisorController'
import BusinessAdvisorConfirmationController from './BusinessAdvisorConfirmationController'
import BusinessAdvisorController from './BusinessAdvisorController'
import CompanyCatalogController from './CompanyCatalogController'
import BusinessAdvisorExportController from './BusinessAdvisorExportController'
import BusinessAdvisorPrivacyRequestController from './BusinessAdvisorPrivacyRequestController'
import BusinessAdvisorAffiliationController from './BusinessAdvisorAffiliationController'
import RepositoryBusinessAdvisorController from './RepositoryBusinessAdvisorController'
import RepositoryController from './RepositoryController'
import FileController from './FileController'
import AccountSettingsController from './AccountSettingsController'
import RepositoryMemberController from './RepositoryMemberController'
import RepositoryCareerController from './RepositoryCareerController'
import Auth from './Auth'
const Controllers = {
    HomeController: Object.assign(HomeController, HomeController),
PrivacyNoticeController: Object.assign(PrivacyNoticeController, PrivacyNoticeController),
UserController: Object.assign(UserController, UserController),
StudentLifecycleController: Object.assign(StudentLifecycleController, StudentLifecycleController),
RoleController: Object.assign(RoleController, RoleController),
CareerController: Object.assign(CareerController, CareerController),
CurriculumController: Object.assign(CurriculumController, CurriculumController),
CurriculumStageController: Object.assign(CurriculumStageController, CurriculumStageController),
CurriculumRequirementController: Object.assign(CurriculumRequirementController, CurriculumRequirementController),
ProjectTypeController: Object.assign(ProjectTypeController, ProjectTypeController),
EducationLevelController: Object.assign(EducationLevelController, EducationLevelController),
AcademicPeriodController: Object.assign(AcademicPeriodController, AcademicPeriodController),
CohortAdvanceController: Object.assign(CohortAdvanceController, CohortAdvanceController),
StudentTermImportController: Object.assign(StudentTermImportController, StudentTermImportController),
AcademicCalendarController: Object.assign(AcademicCalendarController, AcademicCalendarController),
ProjectPeriodController: Object.assign(ProjectPeriodController, ProjectPeriodController),
ProjectPeriodParticipantController: Object.assign(ProjectPeriodParticipantController, ProjectPeriodParticipantController),
AdvisorCapacityController: Object.assign(AdvisorCapacityController, AdvisorCapacityController),
RepositoryAdvisorController: Object.assign(RepositoryAdvisorController, RepositoryAdvisorController),
BusinessAdvisorConfirmationController: Object.assign(BusinessAdvisorConfirmationController, BusinessAdvisorConfirmationController),
BusinessAdvisorController: Object.assign(BusinessAdvisorController, BusinessAdvisorController),
CompanyCatalogController: Object.assign(CompanyCatalogController, CompanyCatalogController),
BusinessAdvisorExportController: Object.assign(BusinessAdvisorExportController, BusinessAdvisorExportController),
BusinessAdvisorPrivacyRequestController: Object.assign(BusinessAdvisorPrivacyRequestController, BusinessAdvisorPrivacyRequestController),
BusinessAdvisorAffiliationController: Object.assign(BusinessAdvisorAffiliationController, BusinessAdvisorAffiliationController),
RepositoryBusinessAdvisorController: Object.assign(RepositoryBusinessAdvisorController, RepositoryBusinessAdvisorController),
RepositoryController: Object.assign(RepositoryController, RepositoryController),
FileController: Object.assign(FileController, FileController),
AccountSettingsController: Object.assign(AccountSettingsController, AccountSettingsController),
RepositoryMemberController: Object.assign(RepositoryMemberController, RepositoryMemberController),
RepositoryCareerController: Object.assign(RepositoryCareerController, RepositoryCareerController),
Auth: Object.assign(Auth, Auth),
}

export default Controllers