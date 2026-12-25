import { sameAnswer } from './answers';
import { applyRule, CORRECT, type AnyTopic } from './model';
import { rat, show, type Rat } from './rational';
import type { Answer, Pick, Problem, RuleId } from './types';

/** How a simulated student decides on each answer. */
export type Student =
  /** Follows one rule. `keeps` below 1 means they sometimes use the correct method instead. */
  | { type: 'rule'; rule: RuleId; slip: number; keeps?: number }
  /** Picks a different misrule at random every time, so there is no single rule to find. */
  | { type: 'hopper'; slip: number };

/**
 * A careless slip near the intended answer: a digit out by one, a lost sign, a neighbouring fraction.
 * The diagnosis does not know about this pattern. It assumes slips are spread evenly.
 */
export function slipFrom(t: AnyTopic, intended: Answer, random: () => number): Answer {
  const oneOf = <T,>(xs: T[]) => xs[Math.floor(random() * xs.length)];
  if (intended.kind === 'pick') return { kind: 'pick', pick: oneOf((['left', 'right', 'same'] as Pick[]).filter(x => x !== intended.pick)) };
  const v = intended.value;
  const options: { value: Rat; shown?: string }[] = [];
  if (t.id === 'fractions') {
    const [n, d] = intended.shown.split('/').map(Number);
    for (const [x, y] of [[n + 1, d], [n - 1, d], [n, d + 1], [n, d - 1], [n + 2, d]]) if (x > 0 && y > 1) options.push({ value: rat(x, y), shown: `${x}/${y}` });
  } else if (t.id === 'subtraction') {
    for (const s of [1, -1, 10, -10, 2, -2]) if (v.n + s >= 0) options.push({ value: rat(v.n + s) });
  } else {
    for (const s of [1, -1, 2, -2]) options.push({ value: rat(v.n + s * v.d, v.d) });
    if (v.n !== 0) options.push({ value: rat(-v.n, v.d) }, { value: rat(-v.n, v.d) });
  }
  const o = oneOf(options.filter(x => x.value.n !== v.n || x.value.d !== v.d));
  return { kind: 'num', value: o.value, shown: o.shown ?? show(o.value) };
}

export function respond(t: AnyTopic, p: Problem, s: Student, random: () => number): Answer {
  let rule = s.type === 'rule' ? s.rule : t.misrules[Math.floor(random() * t.misrules.length)].id;
  if (s.type === 'rule' && s.keeps !== undefined && random() >= s.keeps) rule = CORRECT;
  const intended = (applyRule(t, rule, p) ?? applyRule(t, CORRECT, p)!).answer;
  const answer = random() < s.slip ? slipFrom(t, intended, random) : intended;
  return sameAnswer(answer, intended) ? intended : answer;
}
