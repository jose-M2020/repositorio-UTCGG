import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { USER_TYPE } from '@/shared/types';
import type { UsersTypeSegment, UserTypeOption } from '../../types';

type UsersTypeTabsProps = {
  value: UsersTypeSegment;
  userTypes: UserTypeOption[];
  onValueChange: (value: UsersTypeSegment) => void;
};

export const UsersTypeTabs = ({
  value,
  userTypes,
  onValueChange,
}: UsersTypeTabsProps) => {
  const resolvedValue = value || 'all';

  return (
    <Tabs
      value={resolvedValue}
      onValueChange={(next) => {
        if (next === 'all') {
          onValueChange('');
          return;
        }

        if (
          next === USER_TYPE.ACADEMIC ||
          next === USER_TYPE.WORKFORCE ||
          next === USER_TYPE.STAFF
        ) {
          onValueChange(next);
        }
      }}
    >
      <TabsList
        aria-label="Filtrar usuarios por tipo"
        className="h-auto gap-1 border border-border bg-card p-1 shadow-xs"
      >
        <TabsTrigger
          value="all"
          className="px-3 py-1.5 text-xs data-active:bg-primary/15 data-active:font-semibold data-active:text-primary data-active:ring-1 data-active:ring-primary/30 dark:data-active:bg-primary/20 dark:data-active:text-primary"
        >
          Todos
        </TabsTrigger>
        {userTypes.map((type) => (
          <TabsTrigger
            key={type.value}
            value={type.value}
            className="px-3 py-1.5 text-xs data-active:bg-primary/15 data-active:font-semibold data-active:text-primary data-active:ring-1 data-active:ring-primary/30 dark:data-active:bg-primary/20 dark:data-active:text-primary"
          >
            {type.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};
