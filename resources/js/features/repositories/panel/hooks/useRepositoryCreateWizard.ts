import { useState } from 'react';
import type { RepositoryFormErrors } from '../../shared/types';
import { EMPTY_PROJECT_INFORMATION } from '../constants/projectInformation';
import {
  REPOSITORY_CREATE_STEPS,
  createStepsFor,
  stepHasErrors,
  type RepositoryCreateStepId,
} from '../constants/repositoryCreateSteps';
import { EMPTY_STAFF_PROJECT } from '../constants/staffProject';
import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateOptions,
} from '../types/api';
import type { ProjectInformation } from '../types/projectInformation';
import type { StaffProject } from '../types/staffProject';
import { projectInformationErrors } from '../utils/projectInformation';
import {
  hasOpenTeam,
  needsLead,
  staffProjectErrors,
  staffTeamErrors,
} from '../utils/staffProject';

const initialStaffProject = (
  options: RepositoryCreateOptions,
): StaffProject => {
  const careers =
    options.mode === REPOSITORY_CREATE_MODES.STAFF
      ? Object.keys(options.careers)
      : [];

  return {
    ...EMPTY_STAFF_PROJECT,
    career: careers.length === 1 ? careers[0] : '',
  };
};

/** State of the create page: the current step and what each one filled in. */
export const useRepositoryCreateWizard = (options: RepositoryCreateOptions) => {
  const steps = createStepsFor(options);
  const [stepIndex, setStepIndex] = useState(0);
  const [furthestIndex, setFurthestIndex] = useState(0);
  const [stepErrors, setStepErrors] = useState<RepositoryFormErrors>({});
  const [projectKey, setProjectKey] = useState<string | null>(null);
  const [staffProject, setStaffProject] = useState(() =>
    initialStaffProject(options),
  );
  const [information, setInformation] = useState(EMPTY_PROJECT_INFORMATION);
  const [memberIds, setMemberIds] = useState<number[]>([]);

  const ownProject =
    options.mode === REPOSITORY_CREATE_MODES.ACADEMIC
      ? (options.projects.find((project) => project.key === projectKey) ??
        options.projects[0])
      : null;
  const isLeadNeeded =
    options.mode === REPOSITORY_CREATE_MODES.STAFF &&
    needsLead(staffProject, options);
  const lead = isLeadNeeded ? staffProject.lead : null;

  const memberFilters =
    options.mode === REPOSITORY_CREATE_MODES.STAFF
      ? {
          periodId: Number(staffProject.periodId) || null,
          career: isLeadNeeded ? lead?.career : staffProject.career,
          openTeam: hasOpenTeam(staffProject, options),
          leadId: lead?.id,
        }
      : {
          periodId: ownProject?.project_period_id,
          career: ownProject?.career,
          openTeam: ownProject?.has_open_team,
        };

  const errorsOf = (id: RepositoryCreateStepId): RepositoryFormErrors => {
    if (id === REPOSITORY_CREATE_STEPS.INFORMATION) {
      return projectInformationErrors(information);
    }

    if (options.mode !== REPOSITORY_CREATE_MODES.STAFF) {
      return {};
    }

    return id === REPOSITORY_CREATE_STEPS.PROJECT
      ? staffProjectErrors(staffProject, options)
      : staffTeamErrors(staffProject, options);
  };

  /** Opens the first step with errors, if any, and returns whether all passed. */
  const validate = (from: number, to: number): boolean => {
    for (let index = from; index < to; index += 1) {
      const errors = errorsOf(steps[index].id);

      if (Object.keys(errors).length > 0) {
        setStepErrors(errors);
        setStepIndex(index);

        return false;
      }
    }

    setStepErrors({});

    return true;
  };

  /** Going forward validates the steps in between; going back never does. */
  const goTo = (target: number): boolean => {
    if (!validate(stepIndex, target)) {
      return false;
    }

    setStepIndex(target);
    setFurthestIndex(Math.max(furthestIndex, target));

    return true;
  };

  const validateAll = () => validate(0, steps.length);

  const showServerErrors = (errors: RepositoryFormErrors) => {
    const index = steps.findIndex((step) => stepHasErrors(step, errors));

    if (index >= 0) {
      setStepIndex(index);
    }
  };

  // Another project has other eligible collaborators; the level doesn't matter.
  const changeStaffProject = (next: StaffProject) => {
    setStepErrors({});
    setStaffProject(next);

    if (next.level === staffProject.level) {
      setMemberIds([]);
    }
  };

  const changeLead = (next: StaffProject['lead']) =>
    changeStaffProject({ ...staffProject, lead: next });

  const selectOwnProject = (key: string) => {
    setProjectKey(key);
    setMemberIds([]);
  };

  const changeInformation = (next: ProjectInformation) => {
    setStepErrors({});
    setInformation(next);
  };

  return {
    steps,
    stepIndex,
    furthestIndex,
    step: steps[stepIndex],
    isLastStep: stepIndex === steps.length - 1,
    stepErrors,
    goTo,
    validateAll,
    showServerErrors,
    ownProject,
    selectOwnProject,
    staffProject,
    changeStaffProject,
    changeLead,
    isLeadNeeded,
    lead,
    information,
    changeInformation,
    memberIds,
    setMemberIds,
    memberFilters,
  };
};
