import { describe, expect, it } from 'vitest';
import { ALL_TOPICS, applyRule, getTopic } from '../src/engine';
import type { Problem, RuleId } from '../src/engine';

// Every expected value below was worked by hand from the wording of the rule.
const frac = (an: number, ad: number, bn: number, bd: number): Problem => ({ topic: 'fractions', a: { n: an, d: ad }, b: { n: bn, d: bd } });
const take = (top: number, bottom: number): Problem => ({ topic: 'subtraction', top, bottom });
const int = (a: number, op: '+' | '-', b: number): Problem => ({ topic: 'negatives', a, op, b });
const dec = (left: string, right: string): Problem => ({ topic: 'decimals', left, right });
const line = (a: number, b: number, c: number): Problem => ({ topic: 'equations', a, b, c });

type Row = [Problem, Partial<Record<RuleId, string>>];

const rows: Record<string, Row[]> = {
  fractions: [
    [frac(1, 2, 1, 3), { correct: '5/6', 'add-across': '2/5', 'bigger-bottom': '2/3', 'tops-unchanged': '2/6', 'multiply-across': '1/6', 'add-to-scale': '9/6' }],
    [frac(1, 4, 3, 8), { correct: '5/8', 'add-across': '4/12', 'bigger-bottom': '4/8', 'tops-unchanged': '4/32', 'multiply-across': '3/32', 'add-to-scale': '8/8' }],
    // Same bottoms: only the rules that never look for a common bottom go wrong.
    [frac(1, 5, 2, 5), { correct: '3/5', 'add-across': '3/10', 'bigger-bottom': '3/5', 'tops-unchanged': '3/5', 'multiply-across': '2/25', 'add-to-scale': '3/5' }],
  ],
  subtraction: [
    [take(52, 18), { correct: '34', 'smaller-from-larger': '46', 'no-payback': '44', 'stop-at-zero': '34', 'jump-over-zero': '34', 'zero-gives-digit': '34', 'zero-to-nine': '34' }],
    [take(403, 128), { correct: '275', 'smaller-from-larger': '325', 'no-payback': '385', 'stop-at-zero': '285', 'jump-over-zero': '185', 'zero-gives-digit': '275', 'zero-to-nine': '375' }],
    [take(407, 123), { correct: '284', 'zero-gives-digit': '324', 'smaller-from-larger': '324', 'no-payback': '384', 'stop-at-zero': '284', 'jump-over-zero': '284', 'zero-to-nine': '284' }],
    [take(340, 125), { correct: '215', 'zero-gives-digit': '225', 'smaller-from-larger': '225', 'no-payback': '225' }],
    [take(100, 99), { correct: '1', 'smaller-from-larger': '199', 'zero-gives-digit': '199' }],
    [take(100, 1), { correct: '99', 'zero-to-nine': '199', 'no-payback': '109', 'stop-at-zero': '109', 'jump-over-zero': '9' }],
  ],
  negatives: [
    [int(3, '-', 8), { correct: '-5', 'swap-round': '5', 'two-minuses-plus': '-5', 'drop-second-sign': '-5', 'minus-outside': '-5', 'drop-all-signs': '5' }],
    [int(-3, '-', 5), { correct: '-8', 'swap-round': '-8', 'two-minuses-plus': '8', 'drop-second-sign': '-8', 'minus-outside': '2', 'drop-all-signs': '2' }],
    [int(-7, '+', 3), { correct: '-4', 'swap-round': '-4', 'two-minuses-plus': '-4', 'drop-second-sign': '-4', 'minus-outside': '-10', 'drop-all-signs': '10' }],
    [int(5, '-', -3), { correct: '8', 'two-minuses-plus': '8', 'drop-second-sign': '2', 'minus-outside': '8', 'drop-all-signs': '2' }],
    [int(5, '+', -3), { correct: '2', 'drop-second-sign': '8', 'drop-all-signs': '8' }],
    [int(-4, '+', -2), { correct: '-6', 'two-minuses-plus': '6', 'drop-second-sign': '-2', 'minus-outside': '-2', 'drop-all-signs': '6' }],
    [int(-4, '-', -6), { correct: '2', 'drop-second-sign': '-10', 'minus-outside': '-10', 'two-minuses-plus': '2' }],
  ],
  decimals: [
    [dec('0.25', '0.3'), { correct: 'right', 'whole-number': 'left', 'longer-bigger': 'left', 'shorter-bigger': 'right', 'upside-down': 'right', 'money': 'right' }],
    [dec('0.4', '0.03'), { correct: 'left', 'whole-number': 'left', 'longer-bigger': 'right', 'shorter-bigger': 'left', 'upside-down': 'right', 'money': 'left' }],
    [dec('0.3', '0.4'), { correct: 'right', 'whole-number': 'right', 'longer-bigger': 'right', 'shorter-bigger': 'right', 'upside-down': 'left', 'money': 'right' }],
    [dec('0.5', '0.50'), { correct: 'same', 'whole-number': 'right', 'longer-bigger': 'right', 'shorter-bigger': 'left', 'upside-down': 'left', 'money': 'same' }],
    [dec('0.634', '0.63'), { correct: 'left', 'whole-number': 'left', 'longer-bigger': 'left', 'shorter-bigger': 'right', 'upside-down': 'right', 'money': 'same' }],
    [dec('0.6', '0.06'), { correct: 'left', 'whole-number': 'same', 'longer-bigger': 'right', 'shorter-bigger': 'left', 'upside-down': 'same', 'money': 'left' }],
    // Whole parts differ, so nobody needs to look past the point.
    [dec('3.1', '2.99'), { correct: 'left', 'whole-number': 'left', 'longer-bigger': 'left', 'shorter-bigger': 'left', 'upside-down': 'left', 'money': 'left' }],
  ],
  equations: [
    [line(3, 4, 19), { correct: '5', 'same-sign-move': '23/3', 'subtract-the-times': '12', 'join-unlike': '19/7', 'divide-one-side-part': '7/3', 'divide-wrong-way': '5' }],
    [line(8, 1, 5), { correct: '1/2', 'same-sign-move': '3/4', 'subtract-the-times': '-4', 'join-unlike': '5/9', 'divide-one-side-part': '-3/8', 'divide-wrong-way': '2' }],
    [line(2, -3, 7), { correct: '5', 'same-sign-move': '2', 'subtract-the-times': '8', 'join-unlike': '-7', 'divide-one-side-part': '13/2', 'divide-wrong-way': '5' }],
  ],
};

for (const [topicId, cases] of Object.entries(rows)) {
  describe(topicId, () => {
    for (const [problem, expected] of cases) {
      for (const [ruleId, answer] of Object.entries(expected)) {
        it(`${getTopic(problem.topic).text(problem)}, ${ruleId}: ${answer}`, () => {
          const topic = getTopic(problem.topic);
          const got = applyRule(topic, ruleId, problem);
          expect(got).not.toBeNull();
          expect(topic.sameAnswer(got!.answer, topic.parse(answer!, problem)!)).toBe(true);
        });
      }
    }
  });
}

describe('stuck rules', () => {
  it('returns nothing when a rule cannot be carried through', () => {
    // Jumping over the zero twice leaves no digit to take from.
    expect(applyRule(getTopic('subtraction'), 'jump-over-zero', take(100, 99))).toBeNull();
    // 3x − 3 joined together has no x left.
    expect(applyRule(getTopic('equations'), 'join-unlike', line(3, -3, 6))).toBeNull();
  });
});

describe('every pool', () => {
  for (const topic of ALL_TOPICS) {
    const all = [topic.correct, ...topic.misrules];
    it(`${topic.id}: 4 to 6 misrules, a big enough pool, no repeats`, () => {
      expect(topic.misrules.length).toBeGreaterThanOrEqual(4);
      expect(topic.misrules.length).toBeLessThanOrEqual(6);
      expect(topic.pool.length).toBeGreaterThanOrEqual(24);
      expect(new Set(topic.pool.map(topic.text)).size).toBe(topic.pool.length);
    });
    it(`${topic.id}: every rule finishes every question and shows working`, () => {
      for (const p of topic.pool) for (const r of all) {
        const w = applyRule(topic, r.id, p);
        expect(w, `${r.id} on ${topic.text(p)}`).not.toBeNull();
        expect(w!.lines.length).toBeGreaterThan(0);
        expect(w!.lines.join(' ')).not.toMatch(/NaN|undefined|Infinity/);
      }
    });
    it(`${topic.id}: any two rules can be told apart by at least three questions`, () => {
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const n = topic.pool.filter(p => !topic.sameAnswer(applyRule(topic, all[i].id, p)!.answer, applyRule(topic, all[j].id, p)!.answer)).length;
        expect(n, `${all[i].id} against ${all[j].id}`).toBeGreaterThanOrEqual(3);
      }
    });
  }
});
