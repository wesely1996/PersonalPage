/** Size of 1rem in CSS pixels; it scales with the viewport (see styles.scss). */
export function rootFontSize(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}
