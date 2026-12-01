import en from './locales/en.json';

/** Every displayed text goes through a key of the English catalogue (the reference locale). */
export type MessageKey = keyof typeof en;
export type MessageParams = Readonly<Record<string, string | number>>;

const PLACEHOLDER = /\{(\w+)\}/g;
const englishNumbers = new Intl.NumberFormat('en');

/** Replaces `{name}` placeholders; numbers are locale-formatted, unknown placeholders are kept. */
export function formatMessage(
  template: string,
  params: MessageParams = {},
  numbers: Intl.NumberFormat = englishNumbers,
): string {
  return template.replace(PLACEHOLDER, (placeholder, name: string) => {
    const value = params[name];
    if (value === undefined) return placeholder;
    return typeof value === 'number' ? numbers.format(value) : value;
  });
}

export function t(key: MessageKey, params?: MessageParams): string {
  return formatMessage(en[key], params);
}
