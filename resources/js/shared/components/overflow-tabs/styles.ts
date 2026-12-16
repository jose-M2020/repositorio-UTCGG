/**
 * Visual tokens for OverflowTabs.
 *
 * State classes must not change a tab's dimensions (no font-weight, padding,
 * or border-width changes between active/inactive). Overflow measurement
 * assumes widths stay stable.
 */

/** Gap between tabs. Measured at runtime from the hidden measurer. */
export const OVERFLOW_TABS_GAP = 'gap-1';

export const overflowTabBase =
  'relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2.5 ' +
  'text-sm font-medium outline-none transition-colors motion-reduce:transition-none ' +
  'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ' +
  'disabled:pointer-events-none disabled:opacity-50';

export const overflowTabInactive =
  'text-muted-foreground hover:bg-accent hover:text-accent-foreground';

/** Underline sits on top of the header border (-bottom-px). */
export const overflowTabActive =
  'text-foreground after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary';

export const overflowTabsMenuBase =
  'absolute top-full z-50 mt-1.5 max-h-72 min-w-[12rem] overflow-auto rounded-lg border border-border ' +
  'bg-popover p-1.5 text-popover-foreground shadow-md';

export const overflowTabsMenuItemBase =
  'flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm outline-none ' +
  'hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground ' +
  'disabled:pointer-events-none disabled:opacity-50';

export const overflowTabsMenuItemActive = 'bg-accent/60 text-foreground';

export const overflowTabsPanelBase =
  'mt-6 outline-none focus-visible:ring-2 focus-visible:ring-ring';
