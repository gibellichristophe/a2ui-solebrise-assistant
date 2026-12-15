/**
 * Light or dark appearance. The page follows the system until the visitor chooses;
 * the choice is set as data-theme on the root element and remembered.
 */
import type { Appearance } from '@/types';

export const APPEARANCE_KEY = 'solebrise:appearance';
const CHANGE_EVENT = 'solebrise:appearancechange';

/** Runs in the <head>, before the first paint: no flash of the wrong appearance. */
export const APPEARANCE_SCRIPT = `try{var a=localStorage.getItem(${JSON.stringify(APPEARANCE_KEY)});if(a==="light"||a==="dark")document.documentElement.dataset.theme=a}catch(e){}`;

// Missing in jsdom and in very old browsers: the page is then light until the visitor chooses.
const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)');

export function currentAppearance(): Appearance {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return systemDark()?.matches ? 'dark' : 'light';
}

export function chooseAppearance(appearance: Appearance): void {
  document.documentElement.dataset.theme = appearance;
  try {
    localStorage.setItem(APPEARANCE_KEY, appearance);
  } catch {
    // Storage blocked by the browser: the choice lasts for this visit only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Calls back when the visitor or the system changes the appearance. */
export function subscribeToAppearance(onChange: () => void): () => void {
  const media = systemDark();
  media?.addEventListener('change', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    media?.removeEventListener('change', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}
