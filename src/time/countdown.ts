import { newYearMoment, zonedParts, type ZonedParts } from './zones';

export interface Countdown {
  /** Поточні дата й час у вибраному поясі. */
  clock: ZonedParts;
  isNewYearDay: boolean;
  /** Рік, до якого йде відлік у заголовку. */
  nextYear: number;
  /** Рік, з яким вітаємо. */
  partyYear: number;
  secondsLeft: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getCountdown(now: number, zone: string, rehearsalEnd: number | null = null): Countdown {
  const clock = zonedParts(now, zone);
  const isNewYearDay = clock.month === 1 && clock.day === 1;
  const nextYear = clock.year + 1;
  const target = rehearsalEnd ?? newYearMoment(nextYear, zone);
  const secondsLeft = Math.max(0, Math.ceil((target - now) / 1000));

  return {
    clock,
    isNewYearDay,
    nextYear,
    partyYear: isNewYearDay ? clock.year : nextYear,
    secondsLeft,
    days: Math.floor(secondsLeft / 86_400),
    hours: Math.floor(secondsLeft / 3600) % 24,
    minutes: Math.floor(secondsLeft / 60) % 60,
    seconds: secondsLeft % 60,
  };
}
