import { byId, setText } from '../dom';
import type { Lang, Locale } from '../i18n';
import type { Countdown } from '../time/countdown';
import { AnalogClock } from './clock';

type Unit = 'day' | 'hour' | 'minute' | 'second';

const pad = (value: number) => String(value).padStart(2, '0');

/** Назва одиниці з правильною множиною: «1 день», «2 дні», «5 днів». */
function unitName(value: number, unit: Unit, lang: Lang): string {
  const format = new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long' });
  return format.formatToParts(value).find((part) => part.type === 'unit')?.value ?? unit;
}

export class CountdownView {
  private readonly clock = new AnalogClock();

  render(countdown: Countdown, now: number, zone: string, lang: Lang, locale: Locale): void {
    const { days, hours, minutes, seconds, nextYear } = countdown;
    this.renderHeading(locale.heading, nextYear);

    const units = [
      ['d', 'dl', 'day', days, String(days)],
      ['h', 'hl', 'hour', hours, pad(hours)],
      ['m', 'ml', 'minute', minutes, pad(minutes)],
      ['s', 'sl', 'second', seconds, pad(seconds)],
    ] as const;
    for (const [valueId, labelId, unit, value, text] of units) {
      setText(byId(valueId), text);
      setText(byId(labelId), unitName(value, unit, lang));
    }

    const { hour, minute, second } = countdown.clock;
    setText(byId('now'), `${pad(hour)}:${pad(minute)}:${pad(second)}`);
    setText(
      byId('date'),
      new Intl.DateTimeFormat(lang, {
        timeZone: zone,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now),
    );
    this.clock.update(countdown.clock);
  }

  private renderHeading(template: string, year: number): void {
    const [before = '', after = ''] = template.split('{y}');
    const heading = byId('head');
    if (heading.textContent === `${before}${year}${after}`) return;
    const bold = document.createElement('b');
    bold.textContent = String(year);
    heading.replaceChildren(before, bold, after);
  }
}
