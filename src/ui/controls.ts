import { byId } from '../dom';
import { locales, type Locale, type TextKey } from '../i18n';
import { allZones, isValidZone, localZone, POPULAR_ZONES, zoneLabel } from '../time/zones';

export const controls = {
  lang: byId<HTMLSelectElement>('lang'),
  zone: byId<HTMLSelectElement>('tz'),
  name: byId<HTMLInputElement>('who'),
  sound: byId<HTMLButtonElement>('snd'),
  fullscreen: byId<HTMLButtonElement>('full'),
  rehearse: byId<HTMLButtonElement>('test'),
  back: byId<HTMLButtonElement>('back'),
  share: byId<HTMLButtonElement>('share'),
};

export function fillLanguages(): void {
  for (const [code, locale] of Object.entries(locales)) {
    controls.lang.append(new Option(locale.nativeName, code));
  }
}

export function fillZones(locale: Locale, selected: string): void {
  const seen = new Set<string>();
  const group = (label: string, zones: string[]) => {
    const element = document.createElement('optgroup');
    element.label = label;
    for (const zone of zones.filter(isValidZone)) {
      element.append(new Option(zoneLabel(zone), zone));
      seen.add(zone);
    }
    return element;
  };

  controls.zone.replaceChildren(
    group(locale.zoneMine, [localZone()]),
    group(locale.zonePopular, POPULAR_ZONES),
    group(locale.zoneAll, allZones()),
  );
  // пояс із посилання може бути відсутнім у списку браузера (наприклад, UTC)
  if (!seen.has(selected)) controls.zone.append(group(locale.zoneAll, [selected]));
  controls.zone.value = selected;
}

export function renderSoundButton(locale: Locale, enabled: boolean): void {
  controls.sound.textContent = enabled ? `🔊 ${locale.soundOff}` : `🔇 ${locale.soundOn}`;
  controls.sound.setAttribute('aria-pressed', String(enabled));
}

/** Підставляє переклади в елементи з атрибутом data-t. */
export function translatePage(locale: Locale, lang: string): void {
  document.documentElement.lang = lang;
  document.title = locale.title;
  for (const element of document.querySelectorAll<HTMLElement>('[data-t]')) {
    element.textContent = locale[element.dataset.t as TextKey];
  }
  controls.name.placeholder = locale.namePlaceholder;
  byId('gear').setAttribute('aria-label', locale.settings);
}
