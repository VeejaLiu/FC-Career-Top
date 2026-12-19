export type Appearance = 'system' | 'light' | 'dark';

const storageKey = 'fct-appearance';
export const appearanceChangeEvent = 'fct-appearance-changed';

export function subscribeAppearance(listener: () => void) {
  window.addEventListener(appearanceChangeEvent, listener);
  return () => window.removeEventListener(appearanceChangeEvent, listener);
}

export function getAppearance(): Appearance {
  const saved = localStorage.getItem(storageKey);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}

export function isDarkAppearance() {
  return document.body.getAttribute('theme-mode') === 'dark';
}

export function initializeAppearance() {
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    const preference = getAppearance();
    const dark =
      preference === 'system' ? system.matches : preference === 'dark';
    if (dark === isDarkAppearance()) return;
    if (dark) document.body.setAttribute('theme-mode', 'dark');
    else document.body.removeAttribute('theme-mode');
    window.dispatchEvent(new Event(appearanceChangeEvent));
  };
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) apply();
  });
  return (appearance: Appearance) => {
    localStorage.setItem(storageKey, appearance);
    apply();
  };
}

export const setAppearance = initializeAppearance();
