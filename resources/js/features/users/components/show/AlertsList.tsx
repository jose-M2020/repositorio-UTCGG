import { AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui';
import type { UserAlert } from '../../types/show';

type AlertsListProps = {
  alerts: UserAlert[];
  onNavigate?: (href: string) => void;
};

export const AlertsList = ({ alerts, onNavigate }: AlertsListProps) => {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <Alert key={alert.code} variant="default" className="border-amber-300/60">
          <AlertTriangle className="size-4 text-amber-600" aria-hidden />
          <AlertTitle className="text-sm">Atención</AlertTitle>
          <AlertDescription className="text-sm">
            {alert.href ? (
              <button
                type="button"
                className="text-left underline-offset-2 hover:underline"
                onClick={() => onNavigate?.(alert.href!)}
              >
                {alert.message}
              </button>
            ) : (
              alert.message
            )}
          </AlertDescription>
        </Alert>
      ))}
    </div>
  );
};
