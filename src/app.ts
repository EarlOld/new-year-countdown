import { Sound } from './audio/sound';
import { byId } from './dom';
import { Sky } from './effects/sky';
import { isLang, locales, type Locale } from './i18n';
import { buildScenes } from './party/greetings';
import { Stage } from './party/stage';
import { clearAddressBar, loadSettings, putIntoAddressBar, shareUrl } from './settings';
import { storage } from './storage';
import { getCountdown } from './time/countdown';
import { zonedParts } from './time/zones';
import { controls, fillLanguages, fillZones, renderSoundButton, translatePage } from './ui/controls';
import { CountdownView } from './ui/countdownView';
import { CleanScreen } from './ui/fullscreen';
import { Menu } from './ui/menu';

const TICK_MS = 200;
const REHEARSAL_MS = 10_000;

export class App {
  private readonly settings = loadSettings();
  private readonly sound = new Sound();
  private readonly sky = new Sky(byId<HTMLCanvasElement>('sky'), () => this.sound.boom());
  private readonly stage = new Stage();
  private readonly view = new CountdownView();
  private readonly menu = new Menu();
  private readonly screen = new CleanScreen(this.menu);

  private rehearsalEnd: number | null = null;
  /** Рік, з яким зараз вітаємо; null — показуємо відлік. */
  private partyYear: number | null = null;
  /** «пояс + рік», для яких користувач сам закрив привітання. */
  private dismissed = '';
  private lastBeep = 0;

  private get locale(): Locale {
    return locales[this.settings.lang];
  }

  start(): void {
    fillLanguages();
    controls.lang.value = this.settings.lang;
    controls.name.value = this.settings.name;
    this.bindControls();
    this.bindKeyboard();
    this.restoreSound();
    this.applyLanguage();
    setInterval(() => this.tick(), TICK_MS);
  }

  private tick(): void {
    const now = Date.now();
    const { zone, lang } = this.settings;
    const countdown = getCountdown(now, zone, this.rehearsalEnd);
    this.view.render(countdown, now, zone, lang, this.locale);
    this.renderFinalSeconds(countdown.secondsLeft);

    const rehearsing = this.rehearsalEnd !== null;
    // 1 січня минуло, а сторінка досі відкрита
    if (this.partyYear !== null && !rehearsing && !countdown.isNewYearDay) this.stopParty();
    if (this.partyYear !== null) return;

    const rehearsalRang = this.rehearsalEnd !== null && now >= this.rehearsalEnd;
    const newYear = !rehearsing && countdown.isNewYearDay && this.dismissed !== zone + countdown.clock.year;
    if (rehearsalRang || newYear) this.startParty(countdown.partyYear);
  }

  /** Останні 10 секунд великими цифрами з писком. */
  private renderFinalSeconds(secondsLeft: number): void {
    const overlay = byId('final');
    const counting = secondsLeft > 0 && secondsLeft <= 10 && this.partyYear === null;
    overlay.hidden = !counting;
    if (!counting || this.lastBeep === secondsLeft) return;
    this.lastBeep = secondsLeft;
    const digit = document.createElement('span');
    digit.textContent = String(secondsLeft);
    overlay.replaceChildren(digit);
    this.sound.tone(880, 0, 0.18, 0.2);
  }

  private startParty(year: number): void {
    this.partyYear = year;
    this.setPartyVisible(true);
    this.menu.close();
    this.playScenes();
    this.sky.celebrate(true);
    this.sound.playSong();
  }

  private stopParty(): void {
    this.partyYear = null;
    this.rehearsalEnd = null;
    this.lastBeep = 0;
    this.stage.stop();
    this.sound.silence();
    this.sky.celebrate(false);
    this.setPartyVisible(false);
  }

  private setPartyVisible(visible: boolean): void {
    byId('final').hidden = true;
    byId('home').hidden = visible;
    byId('party').hidden = !visible;
    controls.back.hidden = !visible;
  }

  private playScenes(): void {
    if (this.partyYear === null) return;
    const { lang, name } = this.settings;
    this.stage.play(buildScenes(this.locale, lang, this.partyYear, name));
  }

  private setSound(on: boolean, remember = true): void {
    if (!this.sound.setEnabled(on)) return;
    if (remember) storage.set('ny-sound', on ? '1' : '0');
    renderSoundButton(this.locale, on);
    if (this.partyYear !== null) this.sound.playSong();
  }

  /** Браузер дозволяє звук лише після дії користувача, тож чекаємо першого дотику. */
  private restoreSound(): void {
    if (storage.get('ny-sound') !== '1') return;
    addEventListener(
      'pointerdown',
      (event) => {
        const onSoundButton = (event.target as Element).closest('#snd');
        if (!this.sound.enabled && !onSoundButton) this.setSound(true);
      },
      { once: true },
    );
  }

  private applyLanguage(): void {
    translatePage(this.locale, this.settings.lang);
    renderSoundButton(this.locale, this.sound.enabled);
    fillZones(this.locale, this.settings.zone);
    this.playScenes();
    this.tick();
  }

  private bindControls(): void {
    controls.lang.addEventListener('change', () => {
      const { value } = controls.lang;
      if (!isLang(value)) return;
      this.settings.lang = value;
      storage.set('ny-lang', value);
      clearAddressBar();
      this.applyLanguage();
    });

    controls.zone.addEventListener('change', () => {
      this.settings.zone = controls.zone.value;
      storage.set('ny-tz', this.settings.zone);
      clearAddressBar();
      this.stopParty();
      this.dismissed = '';
      this.tick();
    });

    controls.name.addEventListener('input', () => {
      this.settings.name = controls.name.value;
      storage.set('ny-who', this.settings.name);
      clearAddressBar();
      this.playScenes();
    });

    controls.sound.addEventListener('click', () => this.setSound(!this.sound.enabled));
    controls.fullscreen.addEventListener('click', () => this.screen.enter());

    controls.rehearse.addEventListener('click', () => {
      this.menu.close();
      this.stopParty();
      this.setSound(true, false);
      this.rehearsalEnd = Date.now() + REHEARSAL_MS;
      this.tick();
    });

    controls.back.addEventListener('click', () => {
      const { zone } = this.settings;
      this.dismissed = zone + zonedParts(Date.now(), zone).year;
      this.stopParty();
      this.menu.close();
      this.tick();
    });

    controls.share.addEventListener('click', () => void this.share());
    addEventListener('hashchange', () => location.reload());
  }

  private async share(): Promise<void> {
    try {
      await navigator.clipboard.writeText(shareUrl(this.settings));
      controls.share.textContent = this.locale.copied;
      setTimeout(() => (controls.share.textContent = this.locale.share), 1500);
    } catch {
      // буфер недоступний: кладемо посилання в адресний рядок
      putIntoAddressBar(this.settings);
      controls.share.textContent = '↑ URL';
    }
  }

  private bindKeyboard(): void {
    addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.menu.close();
        this.screen.exit();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.target as Element).closest('input, select')) return;
      if (event.code === 'KeyF') this.screen.toggle();
      if (event.code === 'KeyM') this.setSound(!this.sound.enabled);
    });
  }
}
