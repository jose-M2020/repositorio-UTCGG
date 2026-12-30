const SEPARATOR = ', ';

/** Keywords as the server stores them. */
export const joinKeywords = (keywords: string[]): string =>
  keywords.join(SEPARATOR);

export const splitKeywords = (keywords: string): string[] =>
  keywords === '' ? [] : keywords.split(SEPARATOR);
