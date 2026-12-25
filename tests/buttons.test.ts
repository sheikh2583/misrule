import { describe, expect, it } from 'vitest';
import { applyRule, assess, chooseWorksheet, findRule, getTopic, nextQuestion, readClass, seeded, type Pick, type Problem, type Response } from '../src/engine';

const d = getTopic('decimals');
const RUNS = 300;

/** A student who taps the same button whatever the question is. */
function tapOnly(button: Pick, random: () => number) {
  const seen: Response[] = [];
  let v = assess(d, seen);
  while (!v.done) {
    seen.push({ problem: nextQuestion(d, seen, random)!.problem, answer: { kind: 'pick', pick: button } });
    v = assess(d, seen);
  }
  return { v, seen };
}

describe('tapping one button', () => {
  for (const button of ['same', 'left', 'right'] as const) {
    it(`always "${button}" is never given a rule, or called secure`, () => {
      const random = seeded(7);
      const kinds = Array.from({ length: RUNS }, () => tapOnly(button, random).v.kind);
      expect(kinds.filter(k => k !== 'unclear')).toEqual([]);
    });
  }

  it('asks a question where the leading rule predicts another button', () => {
    const p = (left: string, right: string): Problem => ({ topic: 'decimals', left, right });
    const same = (problem: Problem): Response => ({ problem, answer: { kind: 'pick', pick: 'same' } });
    const seen = [same(p('0.634', '0.63')), same(p('0.27', '0.278')), same(p('0.415', '0.41')), same(p('0.5', '0.50'))];
    const v = assess(d, seen);
    expect(v.leading[0].id).toBe('money');
    expect(v.kind).toBe('asking');
    const next = nextQuestion(d, seen)!.problem;
    expect(applyRule(d, 'money', next)!.answer).not.toEqual({ kind: 'pick', pick: 'same' });
  });

  it('one stray tap does not count as using a second button', () => {
    const p = (left: string, right: string): Problem => ({ topic: 'decimals', left, right });
    const tap = (problem: Problem, pick: Pick): Response => ({ problem, answer: { kind: 'pick', pick } });
    // The last answer uses another button, but the leading rule does not predict it.
    const seen = [tap(p('0.634', '0.63'), 'same'), tap(p('0.27', '0.278'), 'same'), tap(p('0.415', '0.41'), 'same'), tap(p('0.52', '0.527'), 'same'), tap(p('0.5', '0.50'), 'same'), tap(p('0.736', '0.732'), 'left')];
    expect(assess(d, seen, { final: true }).kind).not.toBe('misrule');
  });

  it('is not given a rule on the class worksheet either', () => {
    const sheet = chooseWorksheet(d) as Problem[];
    for (const button of ['same', 'left', 'right']) {
      const { pupils } = readClass(d, ['A', ...sheet.map(() => button)].join(', '));
      expect(pupils[0].verdict.kind, button).toBe('unclear');
    }
  });

  it('still names every decimals rule for a student who really follows it', () => {
    for (const { id } of d.misrules) {
      const random = seeded(8);
      for (let i = 0; i < 40; i++) {
        const seen: Response[] = [];
        let v = assess(d, seen);
        while (!v.done) {
          const problem = nextQuestion(d, seen, random)!.problem;
          seen.push({ problem, answer: applyRule(d, id, problem)!.answer });
          v = assess(d, seen);
        }
        expect(v.ruleId && findRule(d, v.ruleId).id).toBe(id);
      }
    }
  });
});
