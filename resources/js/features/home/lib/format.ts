const numberFormat = new Intl.NumberFormat('es-MX');

export const formatNumber = (value: number): string =>
  numberFormat.format(value);

export const formatCount = (
  count: number,
  singular: string,
  plural: string,
): string => `${formatNumber(count)} ${count === 1 ? singular : plural}`;

const VISIBLE_AUTHORS = 3;

export const formatAuthors = (authors: string[]): string => {
  const hidden = authors.length - VISIBLE_AUTHORS;
  const visible = authors.slice(0, VISIBLE_AUTHORS).join(', ');

  return hidden > 0 ? `${visible} y ${hidden} más` : visible;
};
