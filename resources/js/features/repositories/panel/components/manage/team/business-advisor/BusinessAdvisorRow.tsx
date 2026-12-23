import { MoreHorizontal } from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui';
import type { RepositoryBusinessAdvisor } from '../../../../../shared/types';
import { initialsFromName, presentText } from '../../format';
import { acceptanceBadge } from '../../../../utils/businessAdvisorStatus';

type BusinessAdvisorRowProps = {
  advisor: RepositoryBusinessAdvisor;
  companyName: string | null | undefined;
  onDetails: () => void;
  onResend: (() => void) | null;
  onChange: (() => void) | null;
  onRelease: (() => void) | null;
};

export const BusinessAdvisorRow = ({
  advisor,
  companyName,
  onDetails,
  onResend,
  onChange,
  onRelease,
}: BusinessAdvisorRowProps) => {
  const name = presentText(advisor.full_name) ?? 'Asesor sin nombre';
  const badge = acceptanceBadge(advisor);
  const meta = [presentText(advisor.job_title), presentText(companyName)]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex items-center gap-3 py-1">
      <Avatar>
        <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          {badge ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <span
                    className="inline-flex"
                    tabIndex={badge.hint ? 0 : -1}
                  />
                }
              >
                <Badge variant={badge.variant} className={badge.className}>
                  {badge.label}
                </Badge>
              </TooltipTrigger>
              {badge.hint ? (
                <TooltipContent>{badge.hint}</TooltipContent>
              ) : null}
            </Tooltip>
          ) : null}
        </div>
        {meta ? (
          <p className="truncate text-xs text-muted-foreground">{meta}</p>
        ) : null}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={`Acciones de ${name}`}
            />
          }
        >
          <MoreHorizontal aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onDetails}>Ver detalles</DropdownMenuItem>
          {onResend ? (
            <DropdownMenuItem onClick={onResend}>
              Reenviar confirmación
            </DropdownMenuItem>
          ) : null}
          {onChange ? (
            <DropdownMenuItem onClick={onChange}>
              Sus datos cambiaron
            </DropdownMenuItem>
          ) : null}
          {onRelease ? (
            <DropdownMenuItem variant="destructive" onClick={onRelease}>
              Liberar
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
