export type TermImportResult = {
  preview: boolean;
  accepted: number;
  rejected: Array<{ line: number; student_number: string; reason: string }>;
};
