import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ALL_TOPICS, applyRule, CORRECT, getTopic, ruleBreaker, tryRule, type Answer, type Problem } from '../src/engine';

const screen = vi.hoisted(() => ({ narrow: false }));
vi.mock('../src/ui/useNarrow', () => ({ useNarrow: () => screen.narrow }));
import { Picture } from '../src/ui/Picture';

/** What a student might type instead, from near misses to nonsense. */
const ODD: Record<string, string[]> = {
  fractions: ['0/5', '3/7', '1/1', '999999/2', '1/999999', '2/3', '5/1', '1 1/2'],
  subtraction: ['0', '-3', '7', '50', '1/2', '1.5', '999999999', '100', '2'],
  negatives: ['0', '-1', '1', '6', '-7', '500', '-500', '1/2', '999999999', '-999999999'],
  decimals: ['left', 'right', 'same'],
  equations: ['0', '-4', '1/2', '-35/3', '0.33', '999999999', '3', '1'],
};
const every = ALL_TOPICS.flatMap(t => t.misrules.map(r => ({ t, id: r.id })));

describe('the student tries their own rule', () => {
  it('covers all 26 rules', () => expect(every.length).toBe(26));

  for (const { t, id } of every) {
    const b = ruleBreaker(t, id);
    const typed = (a: Answer) => t.parse(a.kind === 'pick' ? a.pick : a.shown, b.problem as Problem)!;

    it(`${t.id}: ${id}, using the rule leads to the student's own contradiction`, () => {
      const got = tryRule(t, id, typed(b.theirs.answer));
      expect(got.kind).toBe('rule');
      expect(got.yours).toBe(true);
      expect(got.claim).not.toBe('');
      expect(got.because).not.toBe('');
    });

    it(`${t.id}: ${id}, a right answer is called right, and the rule's answer is not pinned on the student`, () => {
      const got = tryRule(t, id, typed(b.right.answer));
      expect(got.kind).toBe('right');
      expect(got.yours).toBe(false);
      expect(t.sameAnswer(got.drawn, b.theirs.answer)).toBe(true);
      expect(`${got.claim} ${got.because}`).not.toMatch(/your answer/i);
      expect(got.claim).not.toBe('');
    });

    it(`${t.id}: ${id}, any other answer still gets a contradiction to look at`, () => {
      for (const s of ODD[t.id]) {
        const a = t.parse(s, b.problem as Problem);
        if (!a) continue;
        const got = tryRule(t, id, a);
        if (t.sameAnswer(a, b.right.answer)) { expect(got.kind).toBe('right'); continue; }
        expect(got.kind).toBe(t.sameAnswer(a, b.theirs.answer) ? 'rule' : 'other');
        expect(got.claim, s).not.toBe('');
        // Only an answer that is plainly impossible is held up as the student's own contradiction.
        expect(t.sameAnswer(got.drawn, got.yours ? a : b.theirs.answer), s).toBe(true);
        expect(`${got.claim}${got.because}`, s).not.toMatch(/NaN|undefined|Infinity|(^|\s)-\d/);
      }
    });

    it(`${t.id}: ${id}, can ask to be shown`, () => {
      const got = tryRule(t, id, null);
      expect(got.kind).toBe('shown');
      expect(got.yours).toBe(false);
      expect(got.claim).not.toMatch(/your answer/i);
    });
  }

  it('does not read half a unit as a whole number', () => {
    const sub = getTopic('subtraction'), id = sub.misrules[0].id;
    expect(tryRule(sub, id, sub.parse('1/2', ruleBreaker(sub, id).problem as Problem)!).yours).toBe(false);
  });
});

describe('the picture', () => {
  const draw = (problem: Problem, theirs: Answer, right: Answer, yours: boolean) => renderToStaticMarkup(createElement(Picture, { problem, theirs, right, yours }));

  it.each([['desktop', false], ['phone', true]])('can be drawn for every rule and every odd answer on a %s', (_, narrow) => {
    screen.narrow = narrow;
    for (const { t, id } of every) {
      const b = ruleBreaker(t, id);
      const answers = [b.theirs.answer, ...ODD[t.id].map(s => t.parse(s, b.problem as Problem)).filter((a): a is Answer => !!a)];
      for (const a of answers) {
        const got = tryRule(t, id, a);
        const svg = draw(b.problem as Problem, got.drawn, b.right.answer, got.yours);
        expect(svg, `${id} ${JSON.stringify(a)}`).toContain('<svg');
        expect(svg).not.toMatch(/NaN|undefined|Infinity|width="-/);
        expect(svg.length).toBeLessThan(20_000);
        expect(/[Tt]he rule/.test(svg)).toBe(!got.yours && t.id !== 'equations');
      }
    }
  });

  it('labels the equation scales with the sum that was worked out', () => {
    const t = getTopic('equations');
    const p: Problem = { topic: 'equations', a: 4, b: 3, c: 5 };
    const svg = draw(p, t.parse('2', p)!, applyRule(t, CORRECT, p)!.answer, true);
    expect(svg).toContain('4 × 2 + 3 = 11');
    expect(svg).toContain('Right side: 5');
  });
});
