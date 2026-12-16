import { useId, useRef, type KeyboardEvent } from 'react';
import { cn } from 'cn';
import { OverflowTabsMenu } from './overflow-menu';
import { OverflowMoreTriggerContent, OverflowTabContent } from './parts';
import {
  OVERFLOW_TABS_GAP,
  overflowTabActive,
  overflowTabBase,
  overflowTabInactive,
  overflowTabsListBare,
  overflowTabsListFramed,
  overflowTabsPanelBase,
  overflowTabsRootFramed,
} from './styles';
import type { OverflowTabsProps } from './types';
import { useControllableState } from './use-controllable-state';
import { useTabOverflow } from './use-tab-overflow';

const MORE = '__overflow_tabs_more__' as const;
type Entry<T extends string> = T | typeof MORE;

export const OverflowTabs = <T extends string = string>({
  items,
  value,
  defaultValue,
  onValueChange,
  activationMode = 'automatic',
  overflowLabel = 'Más',
  menuAlign = 'end',
  keepMounted = false,
  framed,
  className,
  classNames = {},
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: OverflowTabsProps<T>) => {
  const baseId = useId();
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const moreRef = useRef<HTMLButtonElement>(null);

  const firstEnabled = items.find((item) => !item.disabled)?.value;
  const [current, setCurrent] = useControllableState<T | undefined>({
    value,
    defaultValue: defaultValue ?? firstEnabled,
    onChange: (next) => {
      if (next !== undefined) {
        onValueChange?.(next);
      }
    },
  });

  const activeItem =
    items.find((item) => item.value === current) ??
    items.find((item) => !item.disabled);
  const activeValue = activeItem?.value;

  const select = (next: T) => {
    const item = items.find((entry) => entry.value === next);
    if (item && !item.disabled) {
      setCurrent(next);
    }
  };

  const { rowRef, measureRef, visibleCount } = useTabOverflow(items.length);
  const visible = items.slice(0, visibleCount);
  const overflow = items.slice(visibleCount);
  const hasOverflow = overflow.length > 0;

  const visibleEnabled = visible
    .filter((item) => !item.disabled)
    .map((item) => item.value);
  const sequence: Array<Entry<T>> = hasOverflow
    ? [...visibleEnabled, MORE]
    : visibleEnabled;

  const activeIsVisible = visible.some(
    (item) => item.value === activeValue && !item.disabled,
  );
  const activeIsOverflowed = overflow.some(
    (item) => item.value === activeValue,
  );
  const tabStop: Entry<T> | undefined = activeIsVisible
    ? activeValue
    : activeIsOverflowed
      ? MORE
      : (visibleEnabled[0] ?? (hasOverflow ? MORE : undefined));

  const focusEntry = (entry: Entry<T>) => {
    if (entry === MORE) {
      moreRef.current?.focus();
      return;
    }
    tabRefs.current.get(entry)?.focus();
  };

  const handleNavKey = (
    event: KeyboardEvent<HTMLElement>,
    from: Entry<T>,
  ) => {
    if (sequence.length === 0) {
      return;
    }

    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const nextKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    const index = sequence.indexOf(from);

    let target: Entry<T> | undefined;
    if (event.key === nextKey) {
      target = sequence[(index + 1) % sequence.length];
    } else if (event.key === prevKey) {
      target = sequence[(index - 1 + sequence.length) % sequence.length];
    } else if (event.key === 'Home') {
      target = visibleEnabled[0];
    } else if (event.key === 'End') {
      target = visibleEnabled[visibleEnabled.length - 1];
    } else if (
      (event.key === 'Enter' || event.key === ' ') &&
      activationMode === 'manual' &&
      from !== MORE
    ) {
      event.preventDefault();
      select(from);
      return;
    } else {
      return;
    }

    if (target === undefined) {
      return;
    }
    event.preventDefault();
    focusEntry(target);
    if (target !== MORE && activationMode === 'automatic') {
      select(target);
    }
  };

  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = (index: number) => `${baseId}-panel-${index}`;
  const moreButtonId = `${baseId}-more`;
  const moreMenuId = `${baseId}-more-menu`;
  const moreActiveLabelId = `${baseId}-more-active`;

  const hasPanels = items.some((item) => item.content !== undefined);
  const isFramed = framed ?? false;

  const hasPanel = (index: number) => {
    const item = items[index];
    return (
      item.content !== undefined && (keepMounted || item.value === activeValue)
    );
  };

  return (
    <div
      className={cn(
        'w-full min-w-0',
        isFramed && overflowTabsRootFramed,
        classNames.root,
        className,
      )}
    >
      <div
        className={cn(
          isFramed ? overflowTabsListFramed : overflowTabsListBare,
          classNames.list,
        )}
      >
        <div
          ref={measureRef}
          aria-hidden="true"
          className={cn(
            'pointer-events-none invisible absolute top-0 left-0 -z-10 flex h-0 w-max overflow-hidden',
            OVERFLOW_TABS_GAP,
          )}
        >
          {items.map((item) => (
            <span
              key={item.value}
              data-measure="tab"
              className={cn(overflowTabBase, classNames.tab, item.className)}
            >
              <OverflowTabContent item={item} classNames={classNames} />
            </span>
          ))}
          <span
            data-measure="more"
            className={cn(overflowTabBase, classNames.tab, classNames.more)}
          >
            <OverflowMoreTriggerContent
              label={overflowLabel}
              reserveWidth
            />
          </span>
        </div>

        <div ref={rowRef} className={cn('flex items-center', OVERFLOW_TABS_GAP)}>
          <div
            role="tablist"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-orientation="horizontal"
            className={cn('flex min-w-0 items-center', OVERFLOW_TABS_GAP)}
          >
            {visible.map((item, index) => {
              const isActive = item.value === activeValue;
              return (
                <button
                  key={item.value}
                  ref={(element) => {
                    if (element) {
                      tabRefs.current.set(item.value, element);
                    } else {
                      tabRefs.current.delete(item.value);
                    }
                  }}
                  id={tabId(index)}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={
                    hasPanel(index) ? panelId(index) : undefined
                  }
                  tabIndex={tabStop === item.value ? 0 : -1}
                  disabled={item.disabled}
                  data-state={isActive ? 'active' : 'inactive'}
                  data-disabled={item.disabled ? '' : undefined}
                  className={cn(
                    overflowTabBase,
                    isActive ? overflowTabActive : overflowTabInactive,
                    classNames.tab,
                    isActive ? classNames.tabActive : classNames.tabInactive,
                    item.className,
                  )}
                  onClick={() => select(item.value)}
                  onKeyDown={(event) => handleNavKey(event, item.value)}
                >
                  <OverflowTabContent item={item} classNames={classNames} />
                </button>
              );
            })}
          </div>

          {hasOverflow ? (
            <OverflowTabsMenu
              items={overflow}
              activeValue={activeValue}
              label={overflowLabel}
              align={menuAlign}
              buttonId={moreButtonId}
              menuId={moreMenuId}
              activeLabelId={moreActiveLabelId}
              buttonRef={moreRef}
              tabIndex={tabStop === MORE ? 0 : -1}
              classNames={classNames}
              onSelect={(next) => select(next as T)}
              onKeyDown={(event) => handleNavKey(event, MORE)}
            />
          ) : null}
        </div>
      </div>

      {hasPanels
        ? items.map((item, index) => {
            if (item.content === undefined) {
              return null;
            }
            const isActive = item.value === activeValue;
            if (!isActive && !keepMounted) {
              return null;
            }

            const isVisibleTab = index < visibleCount;
            return (
              <div
                key={item.value}
                id={panelId(index)}
                role="tabpanel"
                aria-labelledby={
                  isVisibleTab
                    ? tabId(index)
                    : isActive
                      ? moreActiveLabelId
                      : undefined
                }
                hidden={!isActive}
                tabIndex={0}
                className={cn(
                  overflowTabsPanelBase,
                  isFramed ? 'bg-muted/40 p-4 sm:p-6' : 'pt-6',
                  classNames.panel,
                )}
              >
                {item.content}
              </div>
            );
          })
        : null}
    </div>
  );
};
