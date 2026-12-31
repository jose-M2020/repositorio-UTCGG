import type { ReactNode } from 'react';

/** How the stack fills a container that is wide enough. Sizes in rem. */
export type StackLayout = {
  /** Collapsed cards in view, before and after the open one. */
  collapsedCards: number;
  /** Visible part of each collapsed card. */
  peek: number;
};

/** A length that depends on the container: percent of its width plus rem. */
export type StackLength = {
  percent: number;
  rem: number;
};

export type CardBox = {
  left: StackLength;
  width: StackLength;
  /** How much shorter than the open card it is, in rem. */
  drop: number;
  layer: number;
  visible: boolean;
};

export type StackTone = {
  /** Background and text of the card. */
  surface: string;
  /** Solid button on that background. */
  action: string;
};

export type StackPanelContext = {
  index: number;
  tone: StackTone;
};

export type StackedCarouselProps<Item> = {
  items: Item[];
  /** Accessible name of the carousel. */
  label: string;
  getKey: (item: Item) => string | number;
  /** Accessible name of the card; collapsed cards show its first lines. */
  getTitle: (item: Item) => string;
  /** Content of the open card. */
  renderPanel: (item: Item, context: StackPanelContext) => ReactNode;
};
