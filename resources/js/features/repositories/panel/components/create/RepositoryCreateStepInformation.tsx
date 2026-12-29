import { InputField, TextareaField } from '@/shared/components/form';
import type { RepositoryFormErrors } from '../../../shared/types';
import { TITLE_MAX_LENGTH } from '../../constants/projectInformation';
import type { ProjectInformation } from '../../types/projectInformation';
import { RepositoryCreateStep } from './RepositoryCreateStep';
import { RepositoryKeywordsPicker } from './RepositoryKeywordsPicker';

type RepositoryCreateStepInformationProps = {
  errors: RepositoryFormErrors;
  isActive: boolean;
  information: ProjectInformation;
  onInformationChange: (information: ProjectInformation) => void;
};

export const RepositoryCreateStepInformation = ({
  errors,
  isActive,
  information,
  onInformationChange,
}: RepositoryCreateStepInformationProps) => (
  <RepositoryCreateStep
    title="Información del proyecto"
    description="Puedes cambiarla cuando quieras."
    isActive={isActive}
  >
    <InputField
      id="title"
      name="title"
      label="Nombre del proyecto"
      placeholder="Ej. Sistema de riego automático para invernadero"
      required
      maxLength={TITLE_MAX_LENGTH}
      autoComplete="off"
      value={information.title}
      onChange={(event) =>
        onInformationChange({ ...information, title: event.target.value })
      }
      error={errors.title}
    />

    <TextareaField
      id="description"
      name="description"
      label="Descripción"
      placeholder="Qué problema resuelve, para quién y qué se va a entregar"
      required
      rows={6}
      value={information.description}
      onChange={(event) =>
        onInformationChange({ ...information, description: event.target.value })
      }
      error={errors.description}
    />

    <RepositoryKeywordsPicker
      value={information.keywords}
      onValueChange={(keywords) =>
        onInformationChange({ ...information, keywords })
      }
      error={errors.keywords}
    />
  </RepositoryCreateStep>
);
