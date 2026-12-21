import { Form, router } from '@inertiajs/react';
import { useState } from 'react';
import { Globe, Info, Lock, LockKeyhole, Users } from 'lucide-react';
import {
  destroy as destroyRepo,
  updateVisibility,
} from '@/actions/App/Http/Controllers/RepositoryController';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Switch,
} from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';

type SettingsTabProps = {
  repository: Repository;
  onEdit: () => void;
};

export const SettingsTab = ({ repository, onEdit }: SettingsTabProps) => {
  const [pendingVisibility, setPendingVisibility] = useState<
    'public' | 'private' | null
  >(null);
  const [confirmName, setConfirmName] = useState('');
  const nameMatches = confirmName.trim() === repository.title.trim();

  const handleVisibilityChange = (checked: boolean) => {
    const next = checked ? 'public' : 'private';
    const current = repository.is_public ? 'public' : 'private';

    if (next === current) {
      return;
    }

    setPendingVisibility(next);
  };

  const handleConfirmVisibility = () => {
    if (!pendingVisibility) {
      return;
    }

    router.patch(
      updateVisibility.url(repository.slug),
      { visibility: pendingVisibility },
      {
        preserveScroll: true,
        onFinish: () => setPendingVisibility(null),
      },
    );
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Visibilidad</CardTitle>
            <CardDescription>
              Define si el repositorio aparece en el catálogo público.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={
                    repository.is_public
                      ? 'inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/40 text-primary'
                      : 'inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'
                  }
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
                </div>
              </div>
              <Switch
                checked={repository.is_public}
                onCheckedChange={handleVisibilityChange}
                aria-label="Visibilidad pública del repositorio"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Datos del repositorio</CardTitle>
            <CardDescription>
              Título, descripción, tipo, nivel, periodo, carrera, generación y
              palabras clave.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 text-sm text-muted-foreground">
              {[repository.project_type_name, repository.career_name]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={onEdit}
            >
              Editar datos
            </Button>
          </CardContent>
        </Card>

        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive">Zona peligrosa</CardTitle>
            <CardDescription>
              Esta acción no se puede deshacer. Escribe el nombre del
              repositorio para confirmar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <label
              className="block space-y-1"
              htmlFor="delete-repository-confirm"
            >
              <span className="text-sm font-medium">
                Nombre del repositorio
              </span>
              <Input
                id="delete-repository-confirm"
                value={confirmName}
                onChange={(event) => setConfirmName(event.target.value)}
                autoComplete="off"
              />
            </label>
            <Form {...destroyRepo.form(repository.slug)}>
              {({ processing }) => (
                <Button
                  type="submit"
                  variant="destructive"
                  className="min-h-11"
                  disabled={processing || !nameMatches}
                >
                  Eliminar repositorio
                </Button>
              )}
            </Form>
          </CardContent>
        </Card>
      </div>

      <aside className="lg:sticky lg:top-4">
        <Card size="sm" className="bg-muted/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="size-4 text-primary" aria-hidden="true" />
              Reglas de configuración
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <Globe className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Al pasar a público, el proyecto y sus archivos marcados como
                públicos aparecen en el catálogo abierto.
              </li>
              <li className="flex gap-2">
                <LockKeyhole
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                El periodo de proyecto no puede cambiarse mientras haya un
                asesor académico activo.
              </li>
              <li className="flex gap-2">
                <Users className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Los asesores académicos y empresariales se gestionan desde la
                pestaña Equipo.
              </li>
            </ul>
          </CardContent>
        </Card>
      </aside>

      <AlertDialog
        open={pendingVisibility !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingVisibility(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingVisibility === 'public'
                ? '¿Hacer público este repositorio?'
                : '¿Hacer privado este repositorio?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingVisibility === 'public'
                ? 'Aparecerá en el catálogo público junto con sus archivos públicos.'
                : 'Dejará de aparecer en el catálogo público.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction type="button" onClick={handleConfirmVisibility}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
