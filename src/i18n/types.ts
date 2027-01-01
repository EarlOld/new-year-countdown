export interface Locale {
  nativeName: string;
  title: string;
  /** Заголовок відліку; `{y}` замінюється на рік. */
  heading: string;
  settings: string;
  language: string;
  timeZone: string;
  name: string;
  namePlaceholder: string;
  soundOn: string;
  soundOff: string;
  full: string;
  test: string;
  back: string;
  share: string;
  copied: string;
  help: string;
  zoneMine: string;
  zonePopular: string;
  zoneAll: string;
  /** Звертання на ім'я; `{n}` замінюється на ім'я. */
  greetingPrefix: string;
  /** Пари [заголовок, підпис] для сцен після «Happy New Year»; `{y}` — рік. */
  scenes: ReadonlyArray<readonly [title: string, subtitle: string]>;
}

export type TextKey = Exclude<keyof Locale, 'scenes'>;
