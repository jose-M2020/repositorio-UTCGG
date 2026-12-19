import { Form, router } from '@inertiajs/react';
import { useState } from 'react';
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
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Visibilidad</CardTitle>
          <CardDescription>
            Define si el repositorio aparece en el catálogo público.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">
                {repository.is_public ? 'Público' : 'Privado'}
              </p>
              <p className="text-sm text-muted-foreground">
                {repository.is_public
                  ? 'Cualquiera puede ver la página del repositorio.'
                  : 'Solo los miembros pueden ver el repositorio.'}
              </p>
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
            Título, descripción, tipo, carrera y generación.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="outline" className="min-h-11" onClick={onEdit}>
            Editar datos
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Zona peligrosa</CardTitle>
          <CardDescription>
            Esta acción no se puede deshacer. Escribe el nombre del repositorio para confirmar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="block space-y-1" htmlFor="delete-repository-confirm">
            <span className="text-sm font-medium">Nombre del repositorio</span>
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
