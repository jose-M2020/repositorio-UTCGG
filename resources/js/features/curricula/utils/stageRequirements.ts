import type {
  CurriculumRequirementItem,
  CurriculumStageItem,
} from '../types';

export const requirementsForStage = (
  stage: CurriculumStageItem,
  requirements: CurriculumRequirementItem[],
): CurriculumRequirementItem[] =>
  requirements.filter(
    (requirement) =>
      requirement.term_number >= stage.first_term_number &&
      requirement.term_number <= stage.last_term_number,
  );

export const orphanRequirements = (
  stages: CurriculumStageItem[],
  requirements: CurriculumRequirementItem[],
): CurriculumRequirementItem[] =>
  requirements.filter(
    (requirement) =>
      !stages.some(
        (stage) =>
          requirement.term_number >= stage.first_term_number &&
          requirement.term_number <= stage.last_term_number,
      ),
  );

export const termOptionsForStage = (
  stage: CurriculumStageItem,
  stageLabel: string,
): Array<{ value: string; label: string }> => {
  const options: Array<{ value: string; label: string }> = [];

  for (
    let term = stage.first_term_number;
    term <= stage.last_term_number;
    term += 1
  ) {
    options.push({
      value: String(term),
      label: `${term} — ${stageLabel}`,
    });
  }

  return options;
};
