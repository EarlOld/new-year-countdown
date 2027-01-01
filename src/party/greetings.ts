import type { Lang, Locale } from '../i18n';

export interface Scene {
  title: string;
  subtitle: string;
  icons: string;
}

const ICONS = ['🎄✨🎁', '🌟💛🌟', '🕊️🏡❤️', '🍀🚀🎉', '🥳🍾🥳'];
/** Скільки перших локалізованих сцен звертаються на ім'я. */
const PERSONAL_SCENES = 2;

export function buildScenes(locale: Locale, lang: Lang, year: number, who: string): Scene[] {
  const name = who.trim();
  const localized = locale.scenes.map(([title, subtitle], index) => ({
    title: title.replaceAll('{y}', String(year)),
    subtitle:
      name && index < PERSONAL_SCENES
        ? locale.greetingPrefix.replace('{n}', name) +
          subtitle.charAt(0).toLocaleLowerCase(lang) +
          subtitle.slice(1)
        : subtitle,
    icons: ICONS[index % ICONS.length]!,
  }));

  return [{ title: 'Happy New Year!', subtitle: String(year), icons: '🎆🥂🎆' }, ...localized];
}
