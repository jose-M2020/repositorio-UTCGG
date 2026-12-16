/** Gap between tabs. Measured at runtime from the hidden measurer. */
export const OVERFLOW_TABS_GAP = 'gap-1';

/** Fixed label width reserved in the More measurer (avoids oscillation). */
export const OVERFLOW_MORE_LABEL_CLASS = 'max-w-36';
export const OVERFLOW_MORE_LABEL_RESERVE_CLASS = 'w-36';

/**
 * Page header chrome that owns title + tabs (full-bleed with page-container inside).
 * Put OverflowTabs at the bottom of this block so the underline meets the border.
 */
export const overflowTabsPageHeader = 'border-b border-border bg-card';

export const overflowTabBase =
  'relative inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3 py-2.5 ' +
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
  'flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm outline-none ' +
  'hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground ' +
  'disabled:pointer-events-none disabled:opacity-50';

export const overflowTabsMenuItemActive = 'bg-accent/60 text-foreground';

/** Panel under a page header — inherits page `bg-background`. */
export const overflowTabsPanelBase =
  'outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** Tab list flush with parent header border (no second rule). */
export const overflowTabsListBare = 'relative';

/** Optional nested card mode. Prefer page-header pattern. */
export const overflowTabsRootFramed =
  'overflow-hidden rounded-xl border border-border bg-card shadow-xs';

export const overflowTabsListFramed = 'border-b border-border bg-card px-2';
