'use client';
import { useRef, useSyncExternalStore, type KeyboardEvent } from 'react';
import type { Appearance } from '@/types';
import { chooseAppearance, currentAppearance, subscribeToAppearance } from './appearance';

const OPTIONS: ReadonlyArray<{ readonly value: Appearance; readonly label: string; readonly icon: string }> = [
  {
    value: 'light',
    label: 'Clair',
    icon: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4zM4.2 5.6l1.4-1.4 2.8 2.8L7 8.4zm11.4 11.4 1.4-1.4 2.8 2.8-1.4 1.4zM4.2 18.4 7 15.6 8.4 17l-2.8 2.8zM15.6 7l2.8-2.8 1.4 1.4L17 8.4z',
  },
  { value: 'dark', label: 'Sombre', icon: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z' },
];

/** Material segmented buttons, as a radio group: the arrow keys change the choice. */
export function AppearanceSwitch() {
  const buttons = useRef<Partial<Record<Appearance, HTMLButtonElement | null>>>({});
  // The server does not know the appearance: nothing is checked until the browser does.
  const selected = useSyncExternalStore<Appearance | null>(subscribeToAppearance, currentAppearance, () => null);

  const onKeyDown = (event: KeyboardEvent) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    // Two options: every arrow goes to the other one.
    const next: Appearance = selected === 'dark' ? 'light' : 'dark';
    chooseAppearance(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="m3-segmented" role="radiogroup" aria-label="Apparence" onKeyDown={onKeyDown}>
      {OPTIONS.map(({ value, label, icon }) => (
        <button
          key={value}
          ref={element => {
            buttons.current[value] = element;
          }}
          type="button"
          role="radio"
          className="m3-segmented__option"
          aria-label={label}
          aria-checked={selected === value}
          tabIndex={selected === value || (selected === null && value === 'light') ? 0 : -1}
          onClick={() => chooseAppearance(value)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d={icon} />
          </svg>
          <span className="m3-segmented__label">{label}</span>
        </button>
      ))}
    </div>
  );
}
