import type { Menu } from './menu';

const DOUBLE_TAP_MS = 400;

/**
 * «Чистий» режим: на екрані жодних елементів керування.
 * Там, де немає Fullscreen API (iPhone), він працює замість повного екрана.
 */
export class CleanScreen {
  private lastTap = 0;

  constructor(private readonly menu: Menu) {
    document.addEventListener('fullscreenchange', () => this.setClean(!!document.fullscreenElement));
    addEventListener('pointerup', (event) => {
      if (!this.active) return;
      if (event.timeStamp - this.lastTap < DOUBLE_TAP_MS) this.exit();
      this.lastTap = event.timeStamp;
    });
  }

  get active(): boolean {
    return document.body.classList.contains('clean');
  }

  enter(): void {
    this.setClean(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  }

  exit(): void {
    this.setClean(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    this.menu.wake();
  }

  toggle(): void {
    if (this.active) this.exit();
    else this.enter();
  }

  private setClean(on: boolean): void {
    document.body.classList.toggle('clean', on);
    if (on) this.menu.close();
  }
}
