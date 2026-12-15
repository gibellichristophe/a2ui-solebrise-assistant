// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { APPEARANCE_KEY, APPEARANCE_SCRIPT } from './appearance';
import { AppearanceSwitch } from './AppearanceSwitch';

const root = document.documentElement;
const option = (name: string) => screen.getByRole('radio', { name });
const runHeadScript = () => new Function(APPEARANCE_SCRIPT)();

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  delete root.dataset.theme;
});

describe('AppearanceSwitch', () => {
  it('follows the system until a choice is made', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<AppearanceSwitch />);

    expect(option('Sombre').getAttribute('aria-checked')).toBe('true');
    expect(root.dataset.theme).toBeUndefined();
  });

  it('applies and remembers the choice', () => {
    render(<AppearanceSwitch />);
    fireEvent.click(option('Sombre'));

    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem(APPEARANCE_KEY)).toBe('dark');
    expect(option('Sombre').getAttribute('aria-checked')).toBe('true');
    expect(option('Clair').getAttribute('aria-checked')).toBe('false');
  });

  it('changes with the arrow keys, like any radio group', () => {
    render(<AppearanceSwitch />);
    fireEvent.keyDown(option('Clair'), { key: 'ArrowRight' });

    expect(root.dataset.theme).toBe('dark');
    expect(document.activeElement).toBe(option('Sombre'));
    expect(option('Clair').tabIndex).toBe(-1);
  });

  it('keeps the choice for the visit when the storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    render(<AppearanceSwitch />);
    fireEvent.click(option('Sombre'));

    expect(root.dataset.theme).toBe('dark');
  });
});

describe('APPEARANCE_SCRIPT', () => {
  it('restores a saved choice before the first paint', () => {
    localStorage.setItem(APPEARANCE_KEY, 'dark');
    runHeadScript();
    expect(root.dataset.theme).toBe('dark');
  });

  it('ignores an unknown saved value', () => {
    localStorage.setItem(APPEARANCE_KEY, 'neon');
    runHeadScript();
    expect(root.dataset.theme).toBeUndefined();
  });
});
