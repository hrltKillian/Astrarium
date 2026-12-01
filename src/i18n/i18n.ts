import en from './locales/en.json';

/** Every displayed text goes through a key of the English catalogue (the reference locale). */
export type MessageKey = keyof typeof en;
export type MessageParams = Readonly<Record<string, string | number>>;

const PLACEHOLDER = /\{(\w+)\}/g;
const englishNumbers = new Intl.NumberFormat('en');

/** Replaces `{name}` placeholders; numbers are locale-formatted, unknown placeholders are kept. */
export function formatMessage(template: string, params: MessageParams = {}): string {
  return template.replace(PLACEHOLDER, (placeholder, name: string) => {
    const value = params[name];
    if (value === undefined) return placeholder;
    return typeof value === 'number' ? englishNumbers.format(value) : value;
  });
}

export function t(key: MessageKey, params?: MessageParams): string {
  return formatMessage(en[key], params);
}

export function isMessageKey(key: string): key is MessageKey {
  return key in en;
}

/** Key of a tower branch's name, e.g. `tower.penitent_lantern.branchA` (checked by the content tests). */
export function branchKey(towerId: string, branch: 'A' | 'B'): MessageKey {
  const key = `tower.${towerId}.branch${branch}`;
  if (!isMessageKey(key)) throw new Error(`Missing text for "${key}"`);
  return key;
}

/** Key of a content item's name, e.g. `tower.penitent_lantern.name` (checked by the content tests). */
export function nameKey(kind: 'tower' | 'spell' | 'school', id: string): MessageKey {
  const key = `${kind}.${id}.name`;
  if (!isMessageKey(key)) throw new Error(`Missing text for "${key}"`);
  return key;
}
