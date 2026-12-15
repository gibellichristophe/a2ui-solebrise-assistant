import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const CSS = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
const SCHEMES = ['default', 'signature', 'highlight', 'accent'] as const;
const MODES = ['light', 'dark'] as const;

type Roles = ReadonlyMap<string, readonly [light: string, dark: string]>;

/** The colour roles of one scheme block, each with its light and dark value. */
function rolesOf(scheme: string): Roles {
  const block = CSS.match(new RegExp(`\\[data-scheme="${scheme}"\\] \\{([^}]+)\\}`))?.[1] ?? '';
  const declarations = block.matchAll(/--md-sys-color-([\w-]+): (?:light-dark\((#\w{6}), (#\w{6})\)|(#\w{6}));/g);
  return new Map([...declarations].map(([, role, light, dark, both]) => [role, [light ?? both, dark ?? both]] as const));
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(start => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const SURFACES = ['surface', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest'];
const TEXT_PAIRS: ReadonlyArray<readonly [text: string, background: string]> = [
  ...SURFACES.flatMap(surface => ['on-surface', 'on-surface-variant', 'primary'].map(text => [text, surface] as const)),
  ['on-primary', 'primary'],
  ...['primary', 'secondary', 'tertiary', 'error', 'success', 'warning'].map(
    role => [`on-${role}-container`, `${role}-container`] as const,
  ),
];

describe('Material 3 tokens', () => {
  it.each(SCHEMES.flatMap(scheme => MODES.map(mode => ({ scheme, mode }))))(
    'keeps every text readable (WCAG AA) in the $scheme scheme, $mode',
    ({ scheme, mode }) => {
      const roles = rolesOf(scheme);
      const value = (role: string) => roles.get(role)?.[MODES.indexOf(mode)] ?? `missing: ${role}`;
      const tooLow = TEXT_PAIRS.filter(([text, background]) => !(contrast(value(text), value(background)) >= 4.5));
      expect(tooLow).toEqual([]);
    },
  );
});
