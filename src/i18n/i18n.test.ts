import { describe, expect, it } from 'vitest';
import { formatMessage, t } from './i18n';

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
