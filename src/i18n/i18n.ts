import en from './locales/en.json';

/** Every displayed text goes through a key of the English catalogue (the reference locale). */
export type MessageKey = keyof typeof en;
export type MessageParams = Readonly<Record<string, string | number>>;

const PLACEHOLDER = /\{(\w+)\}/g;
const englishNumbers = new Intl.NumberFormat('en');
const signedNumbers = new Intl.NumberFormat('en', { signDisplay: 'exceptZero' });

/** Replaces `{name}` placeholders; numbers are locale-formatted, unknown placeholders are kept. */
export function formatMessage(template: string, params: MessageParams = {}): string {
  return template.replace(PLACEHOLDER, (placeholder, name: string) => {
    const value = params[name];
    if (value === undefined) return placeholder;
    return typeof value === 'number' ? englishNumbers.format(value) : value;
  });
}

/** A number as the locale writes it, e.g. 1,250. */
export function formatNumber(value: number): string {
  return englishNumbers.format(value);
}

const englishList = new Intl.ListFormat('en', { style: 'short', type: 'unit' });

/** A list as the locale writes it, e.g. "Comet, Black Candle, Comet Dust". */
export function formatList(items: readonly string[]): string {
  return englishList.format(items);
}

/** A change shown with its sign, e.g. +15 or −10. */
export function signed(value: number): string {
  return signedNumbers.format(value);
}

/**
 * The dev pseudo-locale (GDD §14.9): every text is accented, a third longer and bracketed, so
 * that a text not going through `t` and a text that would overflow in French both stand out.
 */
let pseudo = false;

export function usePseudoLocale(on: boolean): void {
  pseudo = on;
}

const ACCENTED: Readonly<Record<string, string>> = {
  a: 'á',
  e: 'é',
  i: 'î',
  o: 'ö',
  u: 'ü',
  c: 'ç',
  n: 'ñ',
  A: 'Å',
  E: 'É',
  O: 'Ø',
  U: 'Û',
};
const BRACES = /(\{[^}]*\})/;

/** Placeholders and tooltip markup (`{name}`, `{status:burn}`) are kept as they are. */
export function pseudoLocalize(template: string): string {
  const parts = template.split(BRACES);
  const accented = parts
    .map((part) =>
      BRACES.test(part)
        ? part
        : part.replace(/[aeiouAEOUcn]/g, (letter) => ACCENTED[letter] ?? letter),
    )
    .join('');
  const plainLength = parts.filter((part) => !BRACES.test(part)).join('').length;
  // The padding breaks like words do, every five dots.
  const padding = '·'.repeat(Math.ceil(plainLength / 3)).replace(/(·{5})(?=·)/g, '$1 ');
  return `⟦${accented}${padding}⟧`;
}

export function t(key: MessageKey, params?: MessageParams): string {
  return formatMessage(pseudo ? pseudoLocalize(en[key]) : en[key], params);
}

export function isMessageKey(key: string): key is MessageKey {
  return key in en;
}

/** Key of a content text, checked when used (and by the content tests). */
export function contentKey(key: string): MessageKey {
  if (!isMessageKey(key)) throw new Error(`Missing text for "${key}"`);
  return key;
}

export type ContentKind =
  | 'tower'
  | 'spell'
  | 'school'
  | 'status'
  | 'archetype'
  | 'relic'
  | 'enemy'
  | 'star'
  | 'house'
  | 'influence'
  | 'curse'
  | 'rite'
  | 'character'
  | 'ability'
  | 'prophecy'
  | 'vial'
  | 'talent'
  | 'speaker'
  | 'rarity';

/** Key of a content item's name, e.g. `tower.penitent_lantern.name`. */
export function nameKey(kind: ContentKind, id: string): MessageKey {
  return contentKey(`${kind}.${id}.name`);
}

export function descriptionKey(kind: ContentKind, id: string): MessageKey {
  return contentKey(`${kind}.${id}.description`);
}

/** Key of a tower branch's name or description, e.g. `tower.penitent_lantern.branchA.name`. */
export function branchKey(
  towerId: string,
  branch: 'A' | 'B',
  field: 'name' | 'description' = 'name',
): MessageKey {
  return contentKey(`tower.${towerId}.branch${branch}.${field}`);
}

/** Key of a fact of a tooltip, e.g. `fact.pierce`. */
export function factKey(fact: string): MessageKey {
  return contentKey(`fact.${fact}`);
}
