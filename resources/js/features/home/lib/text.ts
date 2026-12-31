/** Spanish words that read as unfinished at the end of a shortened text. */
const CONNECTORS = new Set(
  'a al con de del e el en la las los o para por que se sin su sus un una y'.split(
    ' ',
  ),
);

const isConnector = (word: string) => CONNECTORS.has(word.toLowerCase());

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Cuts at a whole word that can end the text; keeps it as is when it fits. */
const shortenText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) {
    return text;
  }

  // One more character tells whether the last word is complete.
  const words = text.slice(0, maxLength + 1).split(' ');
  words.pop();

  while (words.length > 1 && isConnector(words[words.length - 1])) {
    words.pop();
  }

  const kept = words.join(' ').replace(/[\s,;:.–—-]+$/, '');

  return `${kept || text.slice(0, maxLength)}…`;
};

/** Whole sentences when they fill most of the space, or a clean cut. */
export const summarize = (text: string, maxLength: number): string => {
  const clean = normalize(text);

  if (clean.length <= maxLength) {
    return clean;
  }

  const [sentences] =
    clean.slice(0, maxLength + 1).match(/^.+[.!?](?=\s)/) ?? [];

  return sentences && sentences.length >= maxLength * 0.75
    ? sentences
    : shortenText(clean, maxLength);
};
