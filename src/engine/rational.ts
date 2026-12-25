/** Exact fractions. No floating point is used anywhere a student's answer is judged. */
export interface Rat { readonly n: number; readonly d: number }

const MINUS = '−';

export function gcd(a: number, b: number): number {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

export function rat(n: number, d = 1): Rat {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) throw new RangeError(`Not an exact fraction: ${n}/${d}`);
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g || 0, d: (s * d) / g };
}
export const add = (a: Rat, b: Rat) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Rat, b: Rat) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Rat, b: Rat) => rat(a.n * b.n, a.d * b.d);
export const div = (a: Rat, b: Rat) => rat(a.n * b.d, a.d * b.n);
export const cmp = (a: Rat, b: Rat): -1 | 0 | 1 => Math.sign(a.n * b.d - b.n * a.d) as -1 | 0 | 1;
export const eq = (a: Rat, b: Rat) => a.n === b.n && a.d === b.d;
export const abs = (a: Rat) => rat(Math.abs(a.n), a.d);
export const toNumber = (a: Rat) => a.n / a.d;

export const int = (n: number) => (n < 0 ? MINUS + -n : String(n));
export const show = (a: Rat) => (a.d === 1 ? int(a.n) : `${int(a.n)}/${a.d}`);

/** Reads "2/5", "1 1/4", "−3" or "2.5". `places` is set only when the student typed a decimal. */
export function parseRat(text: string): { value: Rat; places?: number } | null {
  const t = text.trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
  const m = /^(-?) ?(?:(\d{1,6}) ?\/ ?(\d{1,6})|(\d{1,6}) (\d{1,6})\/(\d{1,6})|(\d{1,9})|(\d{0,6})\.(\d{1,6}))$/.exec(t);
  if (!m) return null;
  const s = m[1] ? -1 : 1;
  if (m[2] !== undefined) return +m[3] === 0 ? null : { value: rat(s * +m[2], +m[3]) };
  if (m[4] !== undefined) return +m[6] === 0 ? null : { value: rat(s * (+m[4] * +m[6] + +m[5]), +m[6]) };
  if (m[7] !== undefined) return { value: rat(s * +m[7]) };
  const scale = 10 ** m[9].length;
  return { value: rat(s * (+(m[8] || 0) * scale + +m[9]), scale), places: m[9].length };
}

/** True when `exact` rounds to the decimal the student typed, with halves rounded up in size. */
export function roundsTo(exact: Rat, typed: Rat, places: number): boolean {
  const half = rat(1, 2 * 10 ** places), gap = sub(abs(typed), abs(exact));
  return exact.n * typed.n >= 0 && cmp(gap, half) <= 0 && cmp(gap, sub(rat(0), half)) > 0;
}
