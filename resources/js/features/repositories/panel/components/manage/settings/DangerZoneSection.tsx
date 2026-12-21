import { Form } from '@inertiajs/react';
import { useState } from 'react';
import { destroy as destroyRepo } from '@/actions/App/Http/Controllers/RepositoryController';
import { Button, CardContent, Input } from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { SettingsSection } from './SettingsSection';

type DangerZoneSectionProps = {
  repository: Repository;
};

export const DangerZoneSection = ({ repository }: DangerZoneSectionProps) => {
  const [confirmName, setConfirmName] = useState('');
  const nameMatches = confirmName.trim() === repository.title.trim();

  return (
    <SettingsSection
      id="danger"
      title="Zona peligrosa"
      tone="danger"
      description="Esta acción no se puede deshacer."
    >
      <CardContent className="space-y-3">
        <label className="block space-y-1" htmlFor="delete-repository-confirm">
          <span className="text-sm font-medium">
            Escribe <span className="font-semibold">{repository.title}</span>{' '}
            para confirmar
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
    </SettingsSection>
  );
};
