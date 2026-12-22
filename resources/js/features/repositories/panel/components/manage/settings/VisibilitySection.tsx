import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Globe, Lock } from 'lucide-react';
import { cn } from 'cn';
import { updateVisibility } from '@/actions/App/Http/Controllers/RepositoryController';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  CardContent,
  Switch,
} from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { SettingsSection } from './SettingsSection';

type Visibility = 'public' | 'private';

type VisibilitySectionProps = {
  repository: Repository;
};

export const VisibilitySection = ({ repository }: VisibilitySectionProps) => {
  const [pending, setPending] = useState<Visibility | null>(null);
  const current: Visibility = repository.is_public ? 'public' : 'private';
  // A private repository needs a cover image to go public (FILE-R8).
  const needsCover = !repository.is_public && repository.images.length === 0;

  const handleChange = (checked: boolean) => {
    const next: Visibility = checked ? 'public' : 'private';

    if (next !== current) {
      setPending(next);
    }
  };

  const handleConfirm = () => {
    if (!pending) {
      return;
    }

    router.patch(
      updateVisibility.url(repository.slug),
      { visibility: pending },
      { preserveScroll: true, onFinish: () => setPending(null) },
    );
  };

  return (
    <SettingsSection
      id="visibility"
      title="Visibilidad"
      description="Al pasar a público, el proyecto y sus archivos marcados como públicos aparecen en el catálogo abierto."
    >
      <CardContent>
        <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                'inline-flex size-9 shrink-0 items-center justify-center rounded-lg',
                repository.is_public
                  ? 'bg-accent/40 text-primary'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {repository.is_public ? (
                <Globe className="size-4" aria-hidden="true" />
              ) : (
                <Lock className="size-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {repository.is_public ? 'Público' : 'Privado'}
              </p>
              <p className="text-sm text-muted-foreground">
                {repository.is_public
                  ? 'Cualquiera puede ver la página del repositorio.'
                  : 'Solo los miembros pueden ver el repositorio.'}
              </p>
              {needsCover ? (
                <p className="text-sm text-destructive">
                  Agrega al menos una imagen de portada en Archivos para hacerlo
                  público.
                </p>
              ) : null}
            </div>
          </div>
          <Switch
            checked={repository.is_public}
            disabled={needsCover}
            onCheckedChange={handleChange}
            aria-label="Visibilidad pública del repositorio"
          />
        </div>
      </CardContent>

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPending(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending === 'public'
                ? '¿Hacer público este repositorio?'
                : '¿Hacer privado este repositorio?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending === 'public'
                ? 'Aparecerá en el catálogo público junto con sus archivos públicos.'
                : 'Dejará de aparecer en el catálogo público.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction type="button" onClick={handleConfirm}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  );
};
