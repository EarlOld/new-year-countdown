export function byId<T extends Element = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Element #${id} not found`);
  return element as Element as T;
}

/** Оновлює текст лише коли він змінився, щоб не смикати DOM кожні 200 мс. */
export function setText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}
