export type CurriculumCareerSummary = {
  id: number;
  code: string;
  name: string;
};

export type EducationLevelOption = {
  id: number;
  code: string;
  name: string;
};

export type ProjectTypeOption = {
  id: number;
  code: string;
  name: string;
};

export type CurriculumStageEducationLevel = EducationLevelOption;

export type CurriculumStageItem = {
  id: number;
  position: number;
  education_level_id: number;
  education_level: CurriculumStageEducationLevel;
  first_term_number: number;
  total_terms: number;
  last_term_number: number;
  degree_title: string | null;
};

export type CurriculumRequirementProjectType = ProjectTypeOption;

export type CurriculumRequirementItem = {
  id: number;
  project_type_id: number;
  project_type: CurriculumRequirementProjectType;
  term_number: number;
  is_mandatory: boolean;
  notes: string | null;
};

export type CurriculumItem = {
  id: number;
  name: string;
  applies_from: string | null;
  is_active: boolean;
  total_terms: number;
  last_term_number: number;
  has_students: boolean;
  stages: CurriculumStageItem[];
  requirements: CurriculumRequirementItem[];
};

export type CurriculumFormErrors = Partial<
  Record<'name' | 'applies_from' | 'is_active', string>
>;

export type CurriculumFormValues = {
  name: string;
  applies_from: string;
  is_active: boolean;
};

export type CurriculumStageFormErrors = Partial<
  Record<'education_level_id' | 'total_terms' | 'degree_title', string>
>;

export type CurriculumStageFormValues = {
  education_level_id: string;
  total_terms: number;
  degree_title: string;
};

export type CurriculumRequirementFormErrors = Partial<
  Record<'project_type_id' | 'term_number' | 'is_mandatory' | 'notes', string>
>;

export type CurriculumRequirementFormValues = {
  project_type_id: string;
  term_number: number;
  is_mandatory: boolean;
  notes: string;
};

export type CareerCurriculaIndexProps = {
  career: CurriculumCareerSummary;
  curricula: CurriculumItem[];
  educationLevels: EducationLevelOption[];
  projectTypes: ProjectTypeOption[];
};