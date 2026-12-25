import { eq, parseRat, roundsTo, show, type Rat } from './rational';
import type { Answer, Problem, Rule, Worked } from './types';

export const num = (value: Rat, shown = show(value)): Answer => ({ kind: 'num', value, shown });
export const pick = (p: 'left' | 'right' | 'same'): Answer => ({ kind: 'pick', pick: p });

export const answerKey = (a: Answer) => (a.kind === 'pick' ? a.pick : `${a.value.n}/${a.value.d}`);

export function sameAnswer(a: Answer, b: Answer): boolean {
  if (a.kind === 'num' && b.kind === 'num') return eq(a.value, b.value);
  return a.kind === 'pick' && b.kind === 'pick' && a.pick === b.pick;
}

/** Carries out a rule. Rules that do not apply use the correct method, as a real student would. */
export function carryOut<P extends Problem>(correct: Rule<P>, rule: Rule<P>, p: P): Worked | null {
  return rule.applies(p) ? rule.solve(p) : correct.solve(p);
}

/**
 * Reads a typed number. A decimal such as 7.67 is matched to 23/3 when that is what the correct
 * method or one of the rules gives, because students often write a rounded decimal.
 */
export function readNumber<P extends Problem>(text: string, p: P, rules: () => Rule<P>[]): Answer | null {
  const got = parseRat(text);
  if (!got) return null;
  const shown = text.trim().replace(/-/g, '−');
  if (got.places !== undefined && got.places >= 1) {
    const all = rules();
    for (const r of all) {
      const w = carryOut(all[0], r, p);
      if (w?.answer.kind === 'num' && w.answer.value.d > 1 && roundsTo(w.answer.value, got.value, got.places)) return num(w.answer.value, shown);
    }
  }
  return num(got.value, shown);
}
