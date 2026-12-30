import type { FocusEvent } from 'react';

/** Rendered outside the field, but opening one isn't leaving it. */
const FIELD_POPUP = '[data-slot="combobox-content"]';

/** `onBlur` of a wrapper: runs when the focus leaves the whole field. */
export const onFieldLeave = (onLeave: () => void) =>
  ({ currentTarget, relatedTarget }: FocusEvent<HTMLElement>) => {
    const next = relatedTarget instanceof Element ? relatedTarget : null;

    if (!currentTarget.contains(next) && !next?.closest(FIELD_POPUP)) {
      onLeave();
    }
  };
