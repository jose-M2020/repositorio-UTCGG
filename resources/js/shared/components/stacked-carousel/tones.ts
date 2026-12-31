import type { StackTone } from './types';

const ON_LIGHT_ACTION = 'bg-brand text-brand-foreground outline-brand';

/** Repeats along the stack; neighbors never share a tone. */
const STACK_TONES: StackTone[] = [
  {
    surface: 'bg-brand text-brand-foreground',
    action: 'bg-brand-foreground text-brand outline-brand-foreground',
  },
  { surface: 'bg-accent text-brand', action: ON_LIGHT_ACTION },
  {
    surface: 'bg-primary text-white',
    action: 'bg-white text-brand outline-white',
  },
  { surface: 'bg-card text-brand', action: ON_LIGHT_ACTION },
  { surface: 'bg-sidebar-accent text-brand', action: ON_LIGHT_ACTION },
];

export const getStackTone = (index: number): StackTone =>
  STACK_TONES[index % STACK_TONES.length];
