/** Turns text into a number, so looks derived from a title never change. */
export function hash(text: string): number {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++) {
    value = Math.imul(value ^ text.charCodeAt(i), 16777619);
  }
  return value >>> 0;
}

/** Repeatable number from 0 up to 1; each `salt` gives an unrelated one. */
export function fraction(seed: number, salt: number): number {
  let value = Math.imul(seed ^ (salt * 0x9e3779b9), 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35);
  return ((value ^ (value >>> 16)) >>> 0) / 2 ** 32;
}

export function pick<T>(items: readonly T[], seed: number, salt: number): T {
  return items[Math.floor(fraction(seed, salt) * items.length)];
}
