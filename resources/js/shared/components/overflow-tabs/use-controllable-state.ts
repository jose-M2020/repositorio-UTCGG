import { useCallback, useEffect, useRef, useState } from 'react';

type Options<S> = {
  value: S | undefined;
  defaultValue: S;
  onChange?: (next: S) => void;
};

/**
 * Supports controlled (`value !== undefined`) and uncontrolled usage.
 * `onChange` fires only when the value actually changes.
 */
export const useControllableState = <S>({
  value,
  defaultValue,
  onChange,
}: Options<S>): [S, (next: S) => void] => {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<S>(defaultValue);
  const current = isControlled ? (value as S) : internal;

  const currentRef = useRef(current);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    currentRef.current = current;
    onChangeRef.current = onChange;
  });

  const set = useCallback(
    (next: S) => {
      if (Object.is(next, currentRef.current)) {
        return;
      }
      if (!isControlled) {
        setInternal(next);
      }
      onChangeRef.current?.(next);
    },
    [isControlled],
  );

  return [current, set];
};
