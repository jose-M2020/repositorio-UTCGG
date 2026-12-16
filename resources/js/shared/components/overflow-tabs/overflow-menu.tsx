import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { cn } from 'cn';
import {
  OverflowMenuCheckIcon,
  OverflowMoreTriggerContent,
  OverflowTabContent,
} from './parts';
import {
  overflowTabActive,
  overflowTabBase,
  overflowTabInactive,
  overflowTabsMenuBase,
  overflowTabsMenuItemActive,
  overflowTabsMenuItemBase,
} from './styles';
import type { OverflowTabItem, OverflowTabsClassNames } from './types';

type FocusTarget = 'first' | 'active' | 'last';

type OverflowTabsMenuProps = {
  items: ReadonlyArray<OverflowTabItem<string>>;
  activeValue: string | undefined;
  label: ReactNode;
  align: 'start' | 'end';
  buttonId: string;
  menuId: string;
  activeLabelId: string;
  buttonRef: RefObject<HTMLButtonElement | null>;
  tabIndex: 0 | -1;
  classNames: OverflowTabsClassNames;
  onSelect: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

export const OverflowTabsMenu = ({
  items,
  activeValue,
  label,
  align,
  buttonId,
  menuId,
  activeLabelId,
  buttonRef,
  tabIndex,
  classNames,
  onSelect,
  onKeyDown,
}: OverflowTabsMenuProps) => {
  const [open, setOpen] = useState(false);
  const [focusTarget, setFocusTarget] = useState<FocusTarget>('active');
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeItem = items.find((item) => item.value === activeValue);
  const hasActive = activeItem !== undefined;

  const enabledIndexes = () =>
    items.reduce<number[]>(
      (accumulator, item, index) =>
        item.disabled ? accumulator : [...accumulator, index],
      [],
    );

  const openMenu = (target: FocusTarget) => {
    setFocusTarget(target);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) {
      return;
    }
    const enabled = enabledIndexes();
    const activeIndex = items.findIndex(
      (item) => item.value === activeValue && !item.disabled,
    );
    const index =
      focusTarget === 'first'
        ? enabled[0]
        : focusTarget === 'last'
          ? enabled[enabled.length - 1]
          : activeIndex >= 0
            ? activeIndex
            : enabled[0];
    if (index !== undefined) {
      itemRefs.current[index]?.focus();
    }
    // Only when it opens: re-focusing on every items change would steal focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (open && items.length === 0) {
      setOpen(false);
    }
  }, [open, items.length]);

  const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown(event);
    if (event.defaultPrevented) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openMenu('active');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu('last');
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMenu('active');
    }
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabled = enabledIndexes();
    const focusedIndex = itemRefs.current.findIndex(
      (element) => element === document.activeElement,
    );
    const position = enabled.indexOf(focusedIndex);

    const focusAt = (index: number | undefined) => {
      if (index === undefined) {
        return;
      }
      event.preventDefault();
      itemRefs.current[index]?.focus();
    };

    switch (event.key) {
      case 'ArrowDown':
        focusAt(enabled[(position + 1) % enabled.length]);
        break;
      case 'ArrowUp':
        focusAt(enabled[(position - 1 + enabled.length) % enabled.length]);
        break;
      case 'Home':
        focusAt(enabled[0]);
        break;
      case 'End':
        focusAt(enabled[enabled.length - 1]);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        break;
      case 'Tab':
        setOpen(false);
        buttonRef.current?.focus();
        break;
    }
  };

  const handleSelect = (value: string) => {
    onSelect(value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        tabIndex={tabIndex}
        data-state={hasActive ? 'active' : 'inactive'}
        className={cn(
          overflowTabBase,
          hasActive ? overflowTabActive : overflowTabInactive,
          classNames.tab,
          hasActive ? classNames.tabActive : classNames.tabInactive,
          classNames.more,
          hasActive && classNames.moreActive,
        )}
        onClick={() => (open ? setOpen(false) : openMenu('active'))}
        onKeyDown={handleButtonKeyDown}
      >
        <OverflowMoreTriggerContent label={label} />
        {activeItem ? (
          <span id={activeLabelId} className="sr-only">
            ({activeItem.label})
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-labelledby={buttonId}
          className={cn(
            overflowTabsMenuBase,
            align === 'end' ? 'end-0' : 'start-0',
            classNames.menu,
          )}
          onKeyDown={handleMenuKeyDown}
        >
          {items.map((item, index) => {
            const isActive = item.value === activeValue;
            return (
              <button
                key={item.value}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                tabIndex={-1}
                disabled={item.disabled}
                className={cn(
                  overflowTabsMenuItemBase,
                  isActive && overflowTabsMenuItemActive,
                  classNames.menuItem,
                  isActive && classNames.menuItemActive,
                  item.className,
                )}
                onClick={() => handleSelect(item.value)}
              >
                <OverflowTabContent item={item} classNames={classNames} />
                {isActive ? <OverflowMenuCheckIcon /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
