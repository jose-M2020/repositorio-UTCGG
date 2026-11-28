export type AcademicCalendarCell = {
  academic_period_id: number;
  academic_period_code: string;
  sequence: number;
  career_id: number;
  career_code: string;
  items: Array<{
    project_type_code: string;
    project_type_name: string;
    expected_students: number;
    confirmed_students: number;
  }>;
};

export type AcademicCalendarPayload = {
  periods: Array<{ id: number; code: string; name: string; sequence: number }>;
  careers: Array<{ id: number; code: string; name: string }>;
  cells: AcademicCalendarCell[];
  students_without_anchor: number;
};