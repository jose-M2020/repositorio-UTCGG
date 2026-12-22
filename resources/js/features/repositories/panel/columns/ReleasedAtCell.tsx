import { Badge } from '@/shared/components/ui';
import { formatDate } from '../components/manage/format';

/** History tables: release date, or an "Activo" badge while still assigned. */
export const ReleasedAtCell = ({ value }: { value?: string | null }) => {
  const released = formatDate(value);

  return released ? (
    <span className="text-muted-foreground">{released}</span>
  ) : (
    <Badge
      variant="outline"
      className="border-accent bg-accent/30 text-accent-foreground"
    >
      Activo
    </Badge>
  );
};
