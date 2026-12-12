/**
 * Prefer a short education-level code when it reads as a label (e.g. TSU);
 * otherwise use the stage name (e.g. Ingeniería).
 */
export const formatStageBoundaryLabel = (
  stageName: string | null | undefined,
  stageCode: string | null | undefined,
): string | null => {
  const code = stageCode?.trim() || null;
  const name = stageName?.trim() || null;

  if (code && /^[A-ZÁÉÍÓÚÑ0-9-]{2,8}$/u.test(code)) {
    return code;
  }

  return name ?? code;
};
