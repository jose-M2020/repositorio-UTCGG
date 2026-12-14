import type { WizardStep } from '../types';

export const readStepFromUrl = (): WizardStep => {
  const raw = new URL(window.location.href).searchParams.get('step');
  if (raw === '2' || raw === '3') {
    return Number(raw) as WizardStep;
  }
  return 1;
};

export const writeStepToUrl = (step: WizardStep | null) => {
  const url = new URL(window.location.href);
  if (step === null) {
    url.searchParams.delete('step');
  } else {
    url.searchParams.set('step', String(step));
  }
  window.history.pushState({}, '', url);
};
