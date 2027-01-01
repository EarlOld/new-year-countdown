import { detectLang, type Lang } from './i18n';
import { storage } from './storage';
import { canonicalZone, isValidZone, localZone } from './time/zones';

export interface Settings {
  lang: Lang;
  zone: string;
  name: string;
}

export const NAME_LIMIT = 30;

/** Пріоритет: посилання, потім збережене, потім налаштування браузера. */
export function loadSettings(): Settings {
  const params = new URLSearchParams(location.hash.slice(1));
  const zone = [params.get('tz'), storage.get('ny-tz'), localZone()].find(
    (candidate): candidate is string => !!candidate && isValidZone(candidate),
  );

  return {
    lang: detectLang([
      params.get('lang'),
      storage.get('ny-lang'),
      ...navigator.languages.map((language) => language.slice(0, 2)),
    ]),
    zone: canonicalZone(zone ?? 'UTC'),
    name: (params.get('name') ?? storage.get('ny-who') ?? '').slice(0, NAME_LIMIT),
  };
}

function toHash({ lang, zone, name }: Settings): string {
  const params = new URLSearchParams({ lang, tz: zone });
  if (name.trim()) params.set('name', name.trim());
  return `#${params}`;
}

export const shareUrl = (settings: Settings): string => location.href.split('#')[0] + toHash(settings);

export const putIntoAddressBar = (settings: Settings): void =>
  history.replaceState(null, '', toHash(settings));

/** Після зміни налаштувань старі параметри з посилання не мають їх перебивати. */
export const clearAddressBar = (): void =>
  history.replaceState(null, '', location.pathname + location.search);
