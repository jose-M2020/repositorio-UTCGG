const dateFormatter = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });

export const presentText = (
  value: string | null | undefined,
): string | null => {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed === '' || trimmed === '—' || trimmed.toLowerCase() === 'null') {
    return null;
  }

  return trimmed;
};

export const formatDate = (value: string | null | undefined): string | null => {
  if (!value) {
    return null;
  }

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      )
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return dateFormatter.format(date);
};

export const formatDateRange = (
  startsAt: string | null | undefined,
  endsAt: string | null | undefined,
): string | null => {
  const start = formatDate(startsAt);
  const end = formatDate(endsAt);

  if (start && end) {
    return `${start} – ${end}`;
  }

  return start ?? end;
};

export const daysUntil = (value: string | null | undefined): number | null => {
  if (!value) {
    return null;
  }

  const target = new Date(value);

  if (Number.isNaN(target.getTime())) {
    return null;
  }

  return Math.ceil((target.getTime() - Date.now()) / 86_400_000);
};

export const initialsFromName = (name: string | null | undefined): string => {
  const present = presentText(name);

  if (!present) {
    return '?';
  }

  return present
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
};

export const keywordList = (keywords: string | null | undefined): string[] => {
  const present = presentText(keywords);

  if (!present) {
    return [];
  }

  return present
    .split(/[,;]/)
    .map((keyword) => keyword.trim())
    .filter((keyword) => keyword !== '');
};
