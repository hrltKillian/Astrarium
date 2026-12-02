import { describe, expect, it } from 'vitest';
import { formatList, formatMessage, pseudoLocalize, t } from './i18n';

describe('formatMessage', () => {
  it('replaces named placeholders', () => {
    expect(formatMessage('Speed ×{speed}', { speed: 2 })).toBe('Speed ×2');
  });

  it('formats numbers for the locale', () => {
    expect(formatMessage('{gold} Glimmer', { gold: 12500 })).toBe('12,500 Glimmer');
  });

  it('keeps unknown placeholders visible', () => {
    expect(formatMessage('Hello {name}')).toBe('Hello {name}');
  });
});

describe('t', () => {
  it('returns the English text for a key', () => {
    expect(t('hud.paused')).toBe('Paused');
    expect(t('hud.speed', { speed: 3 })).toBe('Speed ×3');
  });
});

describe('the pseudo-locale', () => {
  it('accents and lengthens a text by a third, between brackets', () => {
    expect(pseudoLocalize('Call the wave')).toBe('⟦Cáll thé wávé·····⟧');
  });

  it('breaks its padding like words, every five dots', () => {
    expect(pseudoLocalize('Call the wave, then wait')).toBe('⟦Cáll thé wávé, théñ wáît····· ···⟧');
  });

  it('keeps placeholders and markup untouched', () => {
    expect(pseudoLocalize('{amount} Glimmer, {status:burn}')).toBe(
      '⟦{amount} Glîmmér, {status:burn}····⟧',
    );
  });
});

describe('formatList', () => {
  it('joins names as the locale writes a list', () => {
    expect(formatList(['Comet', 'Black Candle', 'Comet Dust'])).toBe(
      'Comet, Black Candle, Comet Dust',
    );
  });
});
