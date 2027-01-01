import { byId } from '../dom';

const IDLE_DELAY = 3000;

export class Menu {
  private readonly panel = byId('menu');
  private readonly gear = byId<HTMLButtonElement>('gear');
  private idleTimer?: number;

  constructor() {
    this.gear.addEventListener('click', () => (this.panel.hidden ? this.open() : this.close()));
    addEventListener('pointerdown', (event) => {
      if (!(event.target as Element).closest('#menu, #gear')) this.close();
    });
    for (const type of ['pointermove', 'pointerdown', 'keydown']) {
      addEventListener(type, () => this.wake());
    }
    this.wake();
  }

  open(): void {
    this.panel.hidden = false;
    this.gear.setAttribute('aria-expanded', 'true');
  }

  close(): void {
    this.panel.hidden = true;
    this.gear.setAttribute('aria-expanded', 'false');
  }

  /** Показує шестерню й курсор і знову ховає їх після паузи. */
  wake(): void {
    document.body.classList.remove('idle');
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      if (this.panel.hidden) document.body.classList.add('idle');
    }, IDLE_DELAY);
  }
}
