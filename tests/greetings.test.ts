import { describe, expect, it } from 'vitest';
import { detectLang, locales } from '../src/i18n';
import { buildScenes } from '../src/party/greetings';

describe('buildScenes', () => {
  it('starts with Happy New Year and fills in the year', () => {
    const scenes = buildScenes(locales.uk, 'uk', 2027, '');
    expect(scenes[0]).toMatchObject({ title: 'Happy New Year!', subtitle: '2027' });
    expect(scenes.at(-1)?.title).toBe('Ласкаво просимо, 2027!');
  });

  it('addresses the person by name', () => {
    const scenes = buildScenes(locales.en, 'en', 2027, ' Ostap ');
    expect(scenes[1]?.subtitle).toBe('Ostap, warmest wishes!');
  });

  it('every language has the same number of scenes', () => {
    const counts = Object.values(locales).map((locale) => locale.scenes.length);
    expect(new Set(counts)).toEqual(new Set([5]));
  });
});

describe('detectLang', () => {
  it('takes the first supported candidate', () => expect(detectLang([null, 'xx', 'pl', 'uk'])).toBe('pl'));
  it('falls back to English', () => expect(detectLang(['xx'])).toBe('en'));
});
