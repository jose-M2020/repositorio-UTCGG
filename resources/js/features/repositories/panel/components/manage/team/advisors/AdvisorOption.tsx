import {
  Avatar,
  AvatarFallback,
  Badge,
  Progress,
} from '@/shared/components/ui';
import type { EligibleAdvisorOption } from '../../../../../shared/types';
import { initialsFromName } from '../../format';

export const isAdvisorFull = (advisor: EligibleAdvisorOption) =>
  advisor.load >= advisor.capacity;

type AdvisorOptionProps = {
  advisor: EligibleAdvisorOption;
  /** Show the "Cupo lleno" badge (when the row stays selectable via override). */
  showFullBadge: boolean;
};

export const AdvisorOption = ({
  advisor,
  showFullBadge,
}: AdvisorOptionProps) => {
  const percent =
    advisor.capacity > 0
      ? Math.min(100, Math.round((advisor.load / advisor.capacity) * 100))
      : 100;

  return (
    <span className="flex items-center gap-3">
      <Avatar size="sm">
        <AvatarFallback>{initialsFromName(advisor.name)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">
            {advisor.name}
          </span>
          {showFullBadge && isAdvisorFull(advisor) ? (
            <Badge variant="destructive">Cupo lleno</Badge>
          ) : null}
        </span>
        <Progress
          value={percent}
          aria-label={`Carga de ${advisor.name}`}
          className="gap-1"
        >
          <span className="text-xs text-muted-foreground tabular-nums">
            {advisor.load}/{advisor.capacity} proyectos
          </span>
        </Progress>
      </span>
    </span>
  );
};
