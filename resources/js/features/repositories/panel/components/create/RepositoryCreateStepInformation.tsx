import { InputField, TextareaField } from '@/shared/components/form';
import type { RepositoryFormErrors } from '../../../shared/types';
import { RepositoryCreateStep } from './RepositoryCreateStep';
import { RepositoryKeywordsPicker } from './RepositoryKeywordsPicker';

type RepositoryCreateStepInformationProps = {
  errors: RepositoryFormErrors;
  isActive: boolean;
};

export const RepositoryCreateStepInformation = ({
  errors,
  isActive,
}: RepositoryCreateStepInformationProps) => (
  <RepositoryCreateStep
    title="Información del repositorio"
    description="Define el nombre, la descripción y las palabras clave."
    isActive={isActive}
  >
    <InputField
      id="title"
      name="title"
      label="Nombre del repositorio"
      required
      maxLength={255}
      error={errors.title}
    />

    <TextareaField
      id="description"
      name="description"
      label="Descripción"
      required
      rows={4}
      error={errors.description}
    />

    <RepositoryKeywordsPicker error={errors.keywords} />
  </RepositoryCreateStep>
);
