/** Small colour helpers for the "Change colour" tab. Mirrors sahayogisaathi/src/theme.ts. */

export type Rgb = [number, number, number];

export const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

export const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
export const toHex = (rgb: Rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
/** `amount` of `b` mixed into `a`. */
export const mix = (a: Rgb, b: Rgb, amount: number): Rgb => a.map((v, i) => v + (b[i] - v) * amount) as Rgb;

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1 to 21. Body text needs 4.5, large text and buttons 3. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(toRgb(a)), luminance(toRgb(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The text colour the website puts on accent-coloured buttons. */
export function onAccent(theme: { background: string; primary: string; accent: string }): string {
  const dark = toHex(mix(toRgb(theme.primary), [0, 0, 0], 0.25));
  return contrast(theme.accent, dark) >= contrast(theme.accent, theme.background) ? dark : theme.background;
}
