import { describe, expect, it } from 'vitest';
import { summarize } from './text';

describe('summarize', () => {
  it('should keep a text that fits', () => {
    expect(summarize('Mide la humedad del suelo.', 200)).toBe(
      'Mide la humedad del suelo.',
    );
  });

  it('should end at a sentence that fills most of the space', () => {
    const sentences = `${'palabra '.repeat(20).trim()}. `;

    expect(summarize(sentences.repeat(3), 200)).toBe(sentences.trim());
  });

  it('should cut at a whole word and drop a trailing connector', () => {
    expect(summarize('Prototipo de energía solar para la región', 32)).toBe(
      'Prototipo de energía solar…',
    );
  });
});
