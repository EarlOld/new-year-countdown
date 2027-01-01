import { byId } from '../dom';
import type { Scene } from './greetings';

const SCENE_MS = 5200;
const FADE_MS = 500;

function block(className: string, text = ''): HTMLDivElement {
  const element = document.createElement('div');
  element.className = className;
  element.textContent = text;
  return element;
}

/** Заголовок, де кожна літера вистрибує окремо, а слова не розриваються. */
function animatedTitle(title: string): HTMLDivElement {
  const heading = block('big');
  let letter = 0;
  title.split(' ').forEach((text, wordIndex) => {
    if (wordIndex) heading.append(' ');
    const word = document.createElement('span');
    word.className = 'word';
    for (const char of text) {
      const span = document.createElement('span');
      span.className = 'ch';
      span.textContent = char;
      span.style.animationDelay = `${letter * 0.06}s, ${1 + letter * 0.09}s`;
      letter++;
      word.append(span);
    }
    heading.append(word);
  });
  return heading;
}

/** Анімоване «відео»: сцени привітання по колу. */
export class Stage {
  private readonly root = byId('stage');
  private timer?: number;

  play(scenes: Scene[]): void {
    this.stop();
    this.show(scenes, 0);
  }

  stop(): void {
    clearTimeout(this.timer);
  }

  private show(scenes: Scene[], index: number): void {
    const scene = scenes[index % scenes.length]!;
    this.root.className = '';
    this.root.replaceChildren(
      block('icons', scene.icons),
      animatedTitle(scene.title),
      block('sub', scene.subtitle),
    );
    this.timer = window.setTimeout(() => {
      this.root.className = 'out';
      this.timer = window.setTimeout(() => this.show(scenes, index + 1), FADE_MS);
    }, SCENE_MS);
  }
}
