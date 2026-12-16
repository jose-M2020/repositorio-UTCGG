import { cn } from 'cn';
import { Badge } from '@/shared/components/ui';

type CurriculumActiveBadgeProps = {
  isActive: boolean;
};

export const CurriculumActiveBadge = ({
  isActive,
}: CurriculumActiveBadgeProps) => {
  return (
    <Badge
      variant="outline"
      className={cn(
        isActive
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-border bg-muted/60 text-muted-foreground',
      )}
    >
      {isActive ? (
        <span
          className="size-1.5 rounded-full bg-primary"
          aria-hidden="true"
        />
      ) : null}
      {isActive ? 'Activo' : 'Inactivo'}
    </Badge>
  );
};
