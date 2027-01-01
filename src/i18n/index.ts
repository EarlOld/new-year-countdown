import { uk } from './locales/uk';
import { en } from './locales/en';
import { pl } from './locales/pl';
import { de } from './locales/de';
import { fr } from './locales/fr';
import { es } from './locales/es';
import { it } from './locales/it';
import { pt } from './locales/pt';
import type { Locale } from './types';

export const locales = { uk, en, pl, de, fr, es, it, pt } satisfies Record<string, Locale>;

export type Lang = keyof typeof locales;
export type { Locale, TextKey } from './types';

export const isLang = (value: string): value is Lang => Object.hasOwn(locales, value);

/** Перша підтримувана мова з переліку кандидатів, інакше англійська. */
export function detectLang(candidates: ReadonlyArray<string | null | undefined>): Lang {
  for (const candidate of candidates) {
    if (candidate && isLang(candidate)) return candidate;
  }
  return 'en';
}
