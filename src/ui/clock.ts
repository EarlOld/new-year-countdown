import { byId } from '../dom';
import type { ZonedParts } from '../time/zones';

export class AnalogClock {
  private readonly hourHand = byId<SVGLineElement>('hh');
  private readonly minuteHand = byId<SVGLineElement>('mh');
  private readonly secondHand = byId<SVGLineElement>('sh');

  constructor() {
    const ticks = byId<SVGGElement>('ticks');
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('y1', major ? '-82' : '-88');
      line.setAttribute('y2', '-92');
      line.setAttribute('stroke', major ? '#f4f1ff' : '#6f68a0');
      line.setAttribute('stroke-width', major ? '2.5' : '1');
      line.setAttribute('transform', `rotate(${i * 6})`);
      ticks.append(line);
    }
  }

  update({ hour, minute, second }: ZonedParts): void {
    this.hourHand.setAttribute('transform', `rotate(${(hour % 12) * 30 + minute / 2})`);
    this.minuteHand.setAttribute('transform', `rotate(${minute * 6 + second / 10})`);
    this.secondHand.setAttribute('transform', `rotate(${second * 6})`);
  }
}
