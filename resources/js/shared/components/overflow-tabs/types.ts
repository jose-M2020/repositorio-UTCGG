import type { ReactNode } from 'react';

export type OverflowTabItem<T extends string = string> = {
  /** Unique and stable identifier of the tab. */
  value: T;
  /** Visible label. */
  label: ReactNode;
  /** Optional leading icon (decorative, hidden from assistive tech). */
  icon?: ReactNode;
  /** Optional trailing badge/counter, e.g. `12`. */
  badge?: ReactNode;
  /**
   * Panel content. Leave it `undefined` when the content is rendered elsewhere
   * (e.g. a router outlet): the component then renders only the tab strip.
   */
  content?: ReactNode;
  disabled?: boolean;
  /** Extra classes for this specific tab. */
  className?: string;
};

export type OverflowTabsActivationMode = 'automatic' | 'manual';

export type OverflowTabsClassNames = {
  root?: string;
  /** Header strip that holds the tabs (the element with the bottom border). */
  list?: string;
  tab?: string;
  tabActive?: string;
  tabInactive?: string;
  icon?: string;
  badge?: string;
  /** "More" trigger. It also receives the tab classes. */
  more?: string;
  moreActive?: string;
  menu?: string;
  menuItem?: string;
  menuItemActive?: string;
  panel?: string;
};

export type OverflowTabsProps<T extends string = string> = {
  items: ReadonlyArray<OverflowTabItem<T>>;

  /** Controlled value. */
  value?: T;
  /** Initial value when uncontrolled. Defaults to the first enabled tab. */
  defaultValue?: T;
  onValueChange?: (value: T) => void;

  /**
   * `automatic`: arrow keys move focus AND select (default).
   * `manual`: arrow keys only move focus; Enter/Space select.
   */
  activationMode?: OverflowTabsActivationMode;

  /** Label of the overflow trigger. */
  overflowLabel?: ReactNode;
  /** Which edge of the "More" button the menu aligns to. */
  menuAlign?: 'start' | 'end';
  /** Keep inactive panels mounted (hidden) to preserve their state. */
  keepMounted?: boolean;

  /**
   * Optional nested card (tabs + panel in one bordered box).
   * Prefer the page pattern: put title + OverflowTabs inside
   * `overflowTabsPageHeader`, and render the panel on the page background.
   * @default false
   */
  framed?: boolean;

  className?: string;
  classNames?: OverflowTabsClassNames;

  'aria-label'?: string;
  'aria-labelledby'?: string;
};
