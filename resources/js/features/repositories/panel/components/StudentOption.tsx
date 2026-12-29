import { Avatar, AvatarFallback } from '@/shared/components/ui';
import { initialsFromName } from './manage/format';

type StudentOptionProps = {
  name: string;
  detail: string;
};

/** Row of a list to choose students from. */
export const StudentOption = ({ name, detail }: StudentOptionProps) => (
  <span className="flex min-w-0 items-center gap-3">
    <Avatar size="sm">
      <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
    </Avatar>
    <span className="min-w-0">
      <span className="block truncate text-sm font-medium text-foreground">
        {name}
      </span>
      <span className="block truncate text-xs text-muted-foreground">
        {detail}
      </span>
    </span>
  </span>
);
