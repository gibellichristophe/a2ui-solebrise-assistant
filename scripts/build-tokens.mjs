/**
 * Generates src/styles/tokens.css: the Material 3 colour roles of each scheme, light and dark.
 * Run `npm run tokens` (Node 22.15 or later) after changing a palette, then `npm test` (contrast).
 */
import { writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// @material/material-color-utilities 0.4.0 imports some files without their extension, which Node refuses.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (error.code === 'ERR_MODULE_NOT_FOUND' && specifier.startsWith('.')) return nextResolve(`${specifier}.js`, context);
      throw error;
    }
  },
});
const { DynamicScheme, Hct, TonalPalette, Variant, hexFromArgb } = await import('@material/material-color-utilities');

const OUTPUT = new URL('../src/styles/tokens.css', import.meta.url);

/** The brand: pine green and sunlight. Change the hues here to get another brand. */
const palettes = {
  primaryPalette: TonalPalette.fromHueAndChroma(165, 38),
  secondaryPalette: TonalPalette.fromHueAndChroma(165, 16),
  tertiaryPalette: TonalPalette.fromHueAndChroma(75, 75),
  neutralPalette: TonalPalette.fromHueAndChroma(150, 5),
  neutralVariantPalette: TonalPalette.fromHueAndChroma(150, 10),
};
const success = TonalPalette.fromHueAndChroma(145, 45);
const warning = TonalPalette.fromHueAndChroma(90, 60);

const ROLES = {
  primary: 'primary',
  'on-primary': 'onPrimary',
  'primary-container': 'primaryContainer',
  'on-primary-container': 'onPrimaryContainer',
  secondary: 'secondary',
  'secondary-container': 'secondaryContainer',
  'on-secondary-container': 'onSecondaryContainer',
  'tertiary-container': 'tertiaryContainer',
  'on-tertiary-container': 'onTertiaryContainer',
  'error-container': 'errorContainer',
  'on-error-container': 'onErrorContainer',
  surface: 'surface',
  'surface-container-low': 'surfaceContainerLow',
  'surface-container': 'surfaceContainer',
  'surface-container-high': 'surfaceContainerHigh',
  'surface-container-highest': 'surfaceContainerHighest',
  'on-surface': 'onSurface',
  'on-surface-variant': 'onSurfaceVariant',
  outline: 'outline',
  'outline-variant': 'outlineVariant',
};

const tone = (palette, value) => hexFromArgb(palette.tone(value));

/** The standard Material roles, plus success and warning, which Material leaves to each product. */
function materialRoles(isDark) {
  const sourceColorHct = Hct.fromInt(palettes.primaryPalette.tone(40));
  const scheme = new DynamicScheme({ sourceColorHct, variant: Variant.TONAL_SPOT, contrastLevel: 0, isDark, ...palettes });
  const [container, onContainer] = isDark ? [30, 90] : [90, 10];
  return {
    ...Object.fromEntries(Object.entries(ROLES).map(([role, getter]) => [role, hexFromArgb(scheme[getter])])),
    'success-container': tone(success, container),
    'on-success-container': tone(success, onContainer),
    'warning-container': tone(warning, container),
    'on-warning-container': tone(warning, onContainer),
  };
}

/** The surface roles drawn from a coloured palette instead of the neutral one: -high for text, -highest for the sun. */
function tintedSurfaces(palette, [surface, low, container, high, highest]) {
  return {
    surface: tone(palette, surface),
    'surface-container-low': tone(palette, low),
    'surface-container': tone(palette, container),
    'surface-container-high': tone(palette, high),
    'surface-container-highest': tone(palette, highest),
  };
}

const { primaryPalette, tertiaryPalette } = palettes;
const light = materialRoles(false);
const dark = materialRoles(true);
// Dark in both appearances, with a sunlight main button.
const signature = {
  ...dark,
  ...tintedSurfaces(primaryPalette, [20, 15, 22, 26, 30]),
  primary: tone(tertiaryPalette, 80),
  'on-primary': tone(tertiaryPalette, 20),
  'outline-variant': tone(primaryPalette, 40),
};
// Darker than the standard primary, to stay readable on a coloured surface.
const tintedLight = { ...light, primary: tone(primaryPalette, 30) };
const TINTED_LIGHT = [90, 95, 93, 98, 84];
const TINTED_DARK = [25, 20, 22, 15, 30];

const SCHEMES = [
  { selector: ':root, [data-scheme="default"]', light, dark },
  { selector: '[data-scheme="signature"]', light: signature, dark: signature },
  {
    selector: '[data-scheme="highlight"]',
    light: { ...tintedLight, ...tintedSurfaces(primaryPalette, TINTED_LIGHT) },
    dark: { ...dark, ...tintedSurfaces(primaryPalette, TINTED_DARK) },
  },
  {
    selector: '[data-scheme="accent"]',
    light: { ...tintedLight, ...tintedSurfaces(tertiaryPalette, TINTED_LIGHT) },
    dark: { ...dark, ...tintedSurfaces(tertiaryPalette, TINTED_DARK) },
  },
];

function block(scheme) {
  const lines = Object.keys(scheme.light).map(role => {
    const [lightValue, darkValue] = [scheme.light[role], scheme.dark[role]];
    const value = lightValue === darkValue ? lightValue : `light-dark(${lightValue}, ${darkValue})`;
    return `  --md-sys-color-${role}: ${value};`;
  });
  return `${scheme.selector} {\n${lines.join('\n')}\n}`;
}

const header = '/* Material 3 colour roles, generated by scripts/build-tokens.mjs. Do not edit by hand: run `npm run tokens`. */';
writeFileSync(OUTPUT, `${header}\n\n${SCHEMES.map(block).join('\n\n')}\n`);
