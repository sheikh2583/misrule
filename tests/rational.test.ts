import { describe, expect, it } from 'vitest';
import { add, cmp, div, eq, mul, parseRat, rat, show, sub } from '../src/engine/rational';

describe('exact fractions', () => {
  it('keeps lowest terms and a positive bottom', () => {
    expect(rat(2, 4)).toEqual({ n: 1, d: 2 });
    expect(rat(3, -6)).toEqual({ n: -1, d: 2 });
    expect(rat(0, 7)).toEqual({ n: 0, d: 1 });
  });
  it('does arithmetic without rounding', () => {
    expect(add(rat(1, 2), rat(1, 3))).toEqual(rat(5, 6));
    expect(sub(rat(1, 10), rat(3, 10))).toEqual(rat(-1, 5));
    expect(mul(rat(2, 3), rat(3, 4))).toEqual(rat(1, 2));
    expect(div(rat(1, 2), rat(-1, 4))).toEqual(rat(-2));
    expect(cmp(rat(2, 5), rat(1, 2))).toBe(-1);
    expect(eq(rat(2, 4), rat(1, 2))).toBe(true);
    expect(() => div(rat(1), rat(0))).toThrow();
  });
  it('reads what a student might type', () => {
    expect(parseRat('2/5')?.value).toEqual(rat(2, 5));
    expect(parseRat(' 1 1/4 ')?.value).toEqual(rat(5, 4));
    expect(parseRat('−3')?.value).toEqual(rat(-3));
    expect(parseRat('-1 1/2')?.value).toEqual(rat(-3, 2));
    expect(parseRat('2.5')?.value).toEqual(rat(5, 2));
    expect(parseRat('2.5')?.places).toBe(1);
    for (const bad of ['', '-', '1/0', 'abc', '1/2/3', '1..2', '99999999999999999999']) expect(parseRat(bad)).toBeNull();
  });
  it('shows a proper minus sign', () => {
    expect(show(rat(-3, 2))).toBe('−3/2');
    expect(show(rat(4))).toBe('4');
  });
});
