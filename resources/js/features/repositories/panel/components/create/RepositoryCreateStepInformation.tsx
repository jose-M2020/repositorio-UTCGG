import { InputField, TextareaField } from '@/shared/components/form';
import { TITLE_MAX_LENGTH } from '../../constants/projectInformation';
import type { RepositoryCreateFormApi } from '../../types/repositoryCreateForm';
import { onFieldLeave } from '../../utils/onFieldLeave';
import { joinKeywords, splitKeywords } from '../../utils/projectInformation';
import { RepositoryCreateStep } from './RepositoryCreateStep';
import { RepositoryKeywordsPicker } from './RepositoryKeywordsPicker';

type RepositoryCreateStepInformationProps = {
  form: RepositoryCreateFormApi;
  isActive: boolean;
};

export const RepositoryCreateStepInformation = ({
  form,
  isActive,
}: RepositoryCreateStepInformationProps) => {
  const { data, errors, setData, validate } = form;

  return (
    <RepositoryCreateStep
      title="Información del proyecto"
      description="Puedes cambiarla cuando quieras."
      isActive={isActive}
    >
      <InputField
        id="title"
        name="title"
        value={data.title}
        onChange={(event) => setData('title', event.target.value)}
        onBlur={() => validate('title')}
        label="Nombre del proyecto"
        placeholder="Ej. Sistema de riego automático para invernadero"
        required
        maxLength={TITLE_MAX_LENGTH}
        autoComplete="off"
        error={errors.title}
      />

      <TextareaField
        id="description"
        name="description"
        value={data.description}
        onChange={(event) => setData('description', event.target.value)}
        onBlur={() => validate('description')}
        label="Descripción"
        placeholder="Qué problema resuelve, para quién y qué se va a entregar"
        required
        className="min-h-32"
        error={errors.description}
      />

      <div onBlur={onFieldLeave(() => validate('keywords'))}>
        <RepositoryKeywordsPicker
          value={splitKeywords(data.keywords)}
          onValueChange={(keywords) =>
            setData('keywords', joinKeywords(keywords))
          }
          error={errors.keywords}
        />
      </div>
    </RepositoryCreateStep>
  );
};
