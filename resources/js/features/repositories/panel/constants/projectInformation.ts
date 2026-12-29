import type { ProjectInformation } from '../types/projectInformation';

export const TITLE_MAX_LENGTH = 255;

/** Limit of the whole list as it is sent, commas included. */
export const KEYWORDS_MAX_LENGTH = 255;

export const EMPTY_PROJECT_INFORMATION: ProjectInformation = {
  title: '',
  description: '',
  keywords: [],
};
