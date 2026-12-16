import { Check, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from 'cn';
import type { OverflowTabItem, OverflowTabsClassNames } from './types';

export const OverflowTabContent = ({
  item,
  classNames,
}: {
  item: OverflowTabItem<string>;
  classNames: OverflowTabsClassNames;
}) => {
  return (
    <>
      {item.icon ? (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex shrink-0 [&>svg]:size-4',
            classNames.icon,
          )}
        >
          {item.icon}
        </span>
      ) : null}
      <span className="truncate">{item.label}</span>
      {item.badge != null ? (
        <span
          className={cn(
            'rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs leading-5 tabular-nums text-muted-foreground',
            classNames.badge,
          )}
        >
          {item.badge}
        </span>
      ) : null}
    </>
  );
};

export const OverflowMoreTriggerContent = ({
  label,
}: {
  label: ReactNode;
}) => {
  return (
    <>
      <span>{label}</span>
      <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
    </>
  );
};

export const OverflowMenuCheckIcon = () => {
  return <Check className="ml-auto size-4 shrink-0" aria-hidden="true" />;
};
