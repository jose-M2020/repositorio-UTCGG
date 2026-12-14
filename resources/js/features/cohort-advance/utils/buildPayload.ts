import { useCohortAdvanceStore } from '../store';
import type { StageBoundaryDecision } from '../types';
import type { CohortAdvancePayload } from '../types/api';
import { isRowSelectable } from './actionLabels';

export const buildCohortAdvancePayload = (
  destinationAcademicPeriodId: number,
  previewFlag: boolean,
): CohortAdvancePayload => {
  const {
    preview,
    mode,
    selectedCareers,
    selectedEntryGenerations,
    rowSelection,
    boundaryDecisions,
  } = useCohortAdvanceStore.getState();

  const excludedStudentIds =
    preview && !previewFlag
      ? preview.rows
          .filter((row) => isRowSelectable(row))
          .filter((row) => !rowSelection[String(row.student_profile_id)])
          .map((row) => row.student_profile_id)
      : [];

  const decisions: Record<string, StageBoundaryDecision> = {};
  if (!previewFlag) {
    for (const [studentId, decision] of Object.entries(boundaryDecisions)) {
      if (rowSelection[String(studentId)]) {
        decisions[studentId] = decision;
      }
    }
  }

  return {
    destination_academic_period_id: destinationAcademicPeriodId,
    mode,
    career_ids: selectedCareers.map((career) => career.id),
    entry_academic_period_ids: selectedEntryGenerations.map(
      (entry) => entry.id,
    ),
    preview: previewFlag ? 1 : 0,
    excluded_student_ids: excludedStudentIds,
    stage_boundary_decisions: decisions,
  };
};
