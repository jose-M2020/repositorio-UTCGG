import type { FormEvent, ReactNode } from 'react';
import { cn } from 'cn';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui';
import {
  settingsSectionDomId,
  type SettingsSectionId,
} from '../../../constants/settingsSections';

type SettingsSectionProps = {
  id: SettingsSectionId;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  tone?: 'default' | 'danger';
  className?: string;
};

/** Anchored card used by every block of the Configuración tab. */
export const SettingsSection = ({
  id,
  title,
  description,
  children,
  tone = 'default',
  className,
}: SettingsSectionProps) => (
  <section
    id={settingsSectionDomId(id)}
    aria-labelledby={`${settingsSectionDomId(id)}-title`}
    className={cn('scroll-mt-24', className)}
  >
    <Card className={cn(tone === 'danger' && 'ring-destructive/40')}>
      <CardHeader>
        <CardTitle
          id={`${settingsSectionDomId(id)}-title`}
          className={cn(tone === 'danger' && 'text-destructive')}
        >
          {title}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      {children}
    </Card>
  </section>
);

type SettingsFormBodyProps = {
  children: ReactNode;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isDirty: boolean;
  processing: boolean;
  recentlySuccessful?: boolean;
  onDiscard: () => void;
  /** Server errors of the form; those not rendered by `fields` show in an alert. */
  errors?: Partial<Record<string, string>>;
  /** Keys this section renders inline errors for. */
  fields?: readonly string[];
};

/** Form body + footer with "Descartar" / "Guardar cambios" for a section. */
export const SettingsFormBody = ({
  children,
  onSubmit,
  isDirty,
  processing,
  recentlySuccessful,
  onDiscard,
  errors = {},
  fields = [],
}: SettingsFormBodyProps) => {
  // Errors on fields this section does not render would otherwise fail silently.
  const otherErrors = Object.entries(errors).filter(
    ([key, message]) => message && !fields.includes(key),
  );

  return (
    <form onSubmit={onSubmit} noValidate={false}>
      <CardContent className="space-y-4 pb-4">
        {otherErrors.length > 0 ? (
          <Alert variant="destructive">
            <AlertTitle>No se pudieron guardar los cambios</AlertTitle>
            <AlertDescription>
              <ul className="list-disc space-y-1 pl-4">
                {otherErrors.map(([key, message]) => (
                  <li key={key}>{message}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : null}
        {children}
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-2">
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {isDirty
            ? 'Tienes cambios sin guardar.'
            : recentlySuccessful
              ? 'Cambios guardados.'
              : 'Sin cambios pendientes.'}
        </p>
        <div className="flex gap-2">
          {isDirty ? (
            <Button
              type="button"
              variant="ghost"
              onClick={onDiscard}
              disabled={processing}
            >
              Descartar
            </Button>
          ) : null}
          <Button type="submit" disabled={!isDirty || processing}>
            {processing ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>
      </CardFooter>
    </form>
  );
};
