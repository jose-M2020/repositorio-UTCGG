import type { RepositoryFormErrors } from '../../shared/types';
import { KEYWORDS_MAX_LENGTH } from '../constants/projectInformation';
import type { ProjectInformation } from '../types/projectInformation';

/** Keywords as the server stores them. */
export const joinKeywords = (keywords: string[]): string => keywords.join(', ');

export const projectInformationErrors = ({
  title,
  description,
  keywords,
}: ProjectInformation): RepositoryFormErrors => {
  const errors: RepositoryFormErrors = {};

  if (title.trim() === '') {
    errors.title = 'Escribe el nombre del proyecto.';
  }

  if (description.trim() === '') {
    errors.description = 'Escribe la descripción.';
  }

  if (keywords.length === 0) {
    errors.keywords =
      'Agrega al menos una palabra clave. Confírmala con Enter o una coma.';
  } else if (joinKeywords(keywords).length > KEYWORDS_MAX_LENGTH) {
    errors.keywords = 'Son demasiadas palabras clave. Quita algunas.';
  }

  return errors;
};
