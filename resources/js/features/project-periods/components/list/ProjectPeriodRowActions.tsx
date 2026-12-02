import { Link } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/ProjectPeriodController';
import { Button } from '@/shared/components/ui';
import type { ProjectPeriodItem } from '../../types';

type ProjectPeriodRowActionsProps = {
  period: ProjectPeriodItem;
};

export const ProjectPeriodRowActions = ({
  period,
}: ProjectPeriodRowActionsProps) => (
  <Button
    type="button"
    variant="outline"
    size="sm"
    render={<Link href={show.url(period.id)} />}
  >
    Abrir
  </Button>
);
