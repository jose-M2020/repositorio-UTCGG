import { useForm } from '@inertiajs/react';
import { useEffect, type FormEvent } from 'react';
import { update } from '@/actions/App/Http/Controllers/RepositoryController';
import { InputField, TextareaField } from '@/shared/components/form';
import type { Repository } from '../../../../shared/types';
import { SettingsFormBody, SettingsSection } from './SettingsSection';

type GeneralSectionProps = {
  repository: Repository;
  autoFocus?: boolean;
};

const valuesFrom = (repository: Repository) => ({
  title: repository.title ?? '',
  description: repository.description ?? '',
  keywords: repository.keywords ?? '',
});

export const GeneralSection = ({
  repository,
  autoFocus = false,
}: GeneralSectionProps) => {
  const form = useForm({ ...valuesFrom(repository), return_tab: 'settings' });

  // Keep defaults in sync after a successful save (props come back updated).
  useEffect(() => {
    form.setDefaults({ ...valuesFrom(repository), return_tab: 'settings' });
  }, [repository.title, repository.description, repository.keywords]);

  useEffect(() => {
    if (autoFocus) {
      document.getElementById('settings-title')?.focus({ preventScroll: true });
    }
  }, [autoFocus]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.submit(update(repository.slug), { preserveScroll: true });
  };

  return (
    <SettingsSection
      id="general"
      title="General"
      description="Cómo se presenta el proyecto en el catálogo. Si el repositorio es público, los cambios se ven de inmediato."
    >
      <SettingsFormBody
        onSubmit={handleSubmit}
        isDirty={form.isDirty}
        processing={form.processing}
        recentlySuccessful={form.recentlySuccessful}
        errors={form.errors}
        fields={['title', 'description', 'keywords']}
        onDiscard={() => {
          form.reset();
          form.clearErrors();
        }}
      >
        <InputField
          id="settings-title"
          name="title"
          label="Nombre del repositorio"
          required
          maxLength={255}
          value={form.data.title}
          onChange={(event) => form.setData('title', event.target.value)}
          error={form.errors.title}
          hint="Cambiar el nombre también actualiza la dirección (URL) del repositorio."
        />
        <TextareaField
          id="settings-description"
          name="description"
          label="Descripción"
          required
          rows={5}
          value={form.data.description}
          onChange={(event) => form.setData('description', event.target.value)}
          error={form.errors.description}
        />
        <InputField
          id="settings-keywords"
          name="keywords"
          label="Palabras clave"
          required
          maxLength={255}
          value={form.data.keywords}
          onChange={(event) => form.setData('keywords', event.target.value)}
          error={form.errors.keywords}
          hint="Sepáralas con comas. Se usan en la búsqueda del catálogo."
        />
      </SettingsFormBody>
    </SettingsSection>
  );
};
