import type { StageBoundaryDecision } from '../types';

export const BOUNDARY_DECISION_ITEMS: Array<{
  value: StageBoundaryDecision;
  label: string;
}> = [
  { value: 'continue', label: 'Continuar al siguiente' },
  { value: 'graduate_stage', label: 'Cerrar / egresar etapa' },
];
