import type { ReactNode } from 'react';

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Marks every word of the query on its own, as the search matches them. */
export const highlightMatch = (text: string, query: string): ReactNode => {
  const words = query.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0 || text === '') {
    return text;
  }

  // Longest first, so a word is not cut short by another one it contains.
  const pattern = words
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|');
  // With a single capture group, split() leaves the matches at odd positions.
  const parts = text.split(new RegExp(`(${pattern})`, 'gi'));

  return parts.map((part, index) => {
    if (index % 2 === 0) {
      return <span key={`${part}-${index}`}>{part}</span>;
    }

    return (
      <mark
        key={`${part}-${index}`}
        className="rounded-sm bg-accent px-0.5 text-accent-foreground"
      >
        {part}
      </mark>
    );
  });
};
