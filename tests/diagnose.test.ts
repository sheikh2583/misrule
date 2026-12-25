import { describe, expect, it } from 'vitest';
import { ALL_TOPICS, applyRule, assess, chooseWorksheet, explain, getTopic, nextQuestion, posterior, recheckQuestions, ruleBreaker } from '../src/engine';
import type { Answer, Problem, Response } from '../src/engine';

const fr = getTopic('fractions');
const q = (an: number, ad: number, bn: number, bd: number): Problem => ({ topic: 'fractions', a: { n: an, d: ad }, b: { n: bn, d: bd } });
const say = (problem: Problem, text: string): Response => ({ problem, answer: getTopic(problem.topic).parse(text, problem)! });

function play(topicId: Problem['topic'], ruleId: string) {
  const topic = getTopic(topicId);
  const seen: Response[] = [];
  let verdict = assess(topic, seen);
  while (!verdict.done) {
    const problem = nextQuestion(topic, seen)!.problem;
    seen.push({ problem, answer: applyRule(topic, ruleId, problem)!.answer });
    verdict = assess(topic, seen);
  }
  return { seen, verdict };
}

describe('belief', () => {
  it('adds up to one and moves towards the rule that fits', () => {
    const before = posterior(fr, []);
    const after = posterior(fr, [say(q(1, 2, 1, 3), '2/5')]);
    const total = Object.values(after).reduce((s, x) => s + x, 0);
    expect(total).toBeCloseTo(1, 10);
    expect(after['add-across']).toBeGreaterThan(before['add-across'] * 4);
  });
  it('does not name a rule from one wrong answer', () => {
    const v = assess(fr, [say(q(1, 2, 1, 3), '2/5')]);
    expect(v.done).toBe(false);
    expect(v.kind).not.toBe('misrule');
  });
  const three = [say(q(1, 2, 1, 3), '2/5'), say(q(1, 4, 3, 8), '4/12'), say(q(1, 5, 2, 5), '3/10')];
  it('names it once enough answers match', () => {
    expect(assess(fr, three).done).toBe(false);
    const v = assess(fr, [...three, say(q(2, 3, 1, 4), '3/7')]);
    expect(v.kind).toBe('misrule');
    expect(v.ruleId).toBe('add-across');
    expect(v.matches).toBe(4);
  });
  it('allows one stray answer in four, but not more', () => {
    expect(assess(fr, [...three, say(q(2, 3, 1, 4), '11/3')]).kind).toBe('misrule');
    expect(assess(fr, [...three, say(q(2, 3, 1, 4), '11/3'), say(q(3, 5, 1, 2), '8/3')]).kind).not.toBe('misrule');
  });
  it('never names a rule for a set of answers that each follow a different one', () => {
    const v = assess(fr, [say(q(1, 2, 1, 3), '2/5'), say(q(1, 4, 3, 8), '4/8'), say(q(2, 3, 1, 4), '3/12'), say(q(3, 5, 1, 2), '3/10'), say(q(1, 2, 1, 5), '2/7')], { final: true });
    expect(v.kind).toBe('unclear');
  });
  it('tries a new kind of question before settling on a rule', () => {
    const sub = getTopic('subtraction');
    const seen: Response[] = [say({ topic: 'subtraction', top: 407, bottom: 123 }, '324'), say({ topic: 'subtraction', top: 608, bottom: 235 }, '433')];
    const kinds = new Set(seen.map(r => sub.family(r.problem)));
    expect(kinds.has(sub.family(nextQuestion(sub, seen)!.problem))).toBe(false);
  });
  it('says it does not know when wrong answers fit nothing', () => {
    const v = assess(fr, [say(q(1, 2, 1, 3), '7/9'), say(q(1, 4, 3, 8), '11/3'), say(q(1, 5, 2, 5), '9/2'), say(q(2, 3, 1, 4), '1/50'), say(q(3, 5, 1, 2), '8/3')]);
    expect(v.done).toBe(true);
    expect(v.kind).toBe('unclear');
  });
  it('forgives one slip by a student who knows the method', () => {
    const v = assess(fr, [say(q(1, 2, 1, 3), '5/6'), say(q(1, 4, 3, 8), '6/8'), say(q(2, 3, 1, 4), '11/12'), say(q(3, 5, 1, 2), '11/10'), say(q(1, 5, 2, 5), '3/5'), say(q(1, 2, 1, 5), '7/10')]);
    expect(v.kind).toBe('secure');
  });
});

describe('a perfectly consistent student', () => {
  for (const topic of ALL_TOPICS) {
    for (const rule of topic.misrules) {
      it(`${topic.id}: finds ${rule.id}`, () => {
        const { verdict, seen } = play(topic.id, rule.id);
        expect(verdict.kind).toBe('misrule');
        expect(verdict.ruleId).toBe(rule.id);
        expect(verdict.matches).toBeGreaterThanOrEqual(3);
        expect(new Set(seen.map(r => topic.text(r.problem))).size).toBe(seen.length);
      });
    }
    it(`${topic.id}: clears the correct method`, () => {
      expect(play(topic.id, 'correct').verdict.kind).toBe('secure');
    });
  }
});

describe('first screen lookup', () => {
  it('lists the rules that give an answer', () => {
    const p = q(1, 2, 1, 3);
    expect(explain(fr, p, fr.parse('2/5', p)!).rules.map(r => r.rule.id)).toEqual(['add-across']);
    expect(explain(fr, p, fr.parse('5/6', p)!).isCorrect).toBe(true);
    expect(explain(fr, p, fr.parse('7/9', p)!).rules).toEqual([]);
  });
  it('matches a rounded decimal to the fraction it came from', () => {
    const eq = getTopic('equations');
    const p: Problem = { topic: 'equations', a: 3, b: 4, c: 19 };
    expect(explain(eq, p, eq.parse('7.67', p)!).rules.map(r => r.rule.id)).toEqual(['same-sign-move']);
  });
});

describe('rule breaker', () => {
  for (const topic of ALL_TOPICS) for (const rule of topic.misrules) {
    it(`${topic.id}: ${rule.id} gets a case that is wrong and impossible`, () => {
      const b = ruleBreaker(topic, rule.id);
      expect(b.score).toBeGreaterThan(0);
      expect(topic.sameAnswer(b.theirs.answer, b.right.answer)).toBe(false);
      expect(b.claim.length).toBeGreaterThan(10);
    });
  }
  it('catches adding across with a sum that gained nothing or shrank', () => {
    const b = ruleBreaker(fr, 'add-across');
    expect(fr.text(b.problem)).toBe('1/2 + 1/2');
  });
  it('catches smaller-from-larger by ending with more than the start', () => {
    const b = ruleBreaker(getTopic('subtraction'), 'smaller-from-larger');
    const p = b.problem as Extract<Problem, { topic: 'subtraction' }>;
    const a = b.theirs.answer as Extract<Answer, { kind: 'num' }>;
    expect(a.value.n).toBeGreaterThan(p.top);
  });
});

describe('recheck and worksheet', () => {
  for (const topic of ALL_TOPICS) {
    it(`${topic.id}: rechecks with unseen questions the rule would get wrong`, () => {
      for (const rule of topic.misrules) {
        const { seen } = play(topic.id, rule.id);
        const fresh = recheckQuestions(topic, rule.id, seen.map(r => r.problem));
        expect(fresh.length).toBe(3);
        for (const p of fresh) {
          expect(seen.some(r => topic.text(r.problem) === topic.text(p))).toBe(false);
          expect(topic.sameAnswer(applyRule(topic, rule.id, p)!.answer, topic.correct.solve(p as never)!.answer)).toBe(false);
        }
      }
    });
    it(`${topic.id}: the worksheet is fixed and names every misrule when answers are consistent`, () => {
      const sheet = chooseWorksheet(topic);
      expect(chooseWorksheet(topic).map(topic.text)).toEqual(sheet.map(topic.text));
      for (const rule of topic.misrules) {
        const v = assess(topic, sheet.map(problem => ({ problem, answer: applyRule(topic, rule.id, problem)!.answer })), { final: true });
        expect(v.ruleId, rule.id).toBe(rule.id);
      }
    });
  }
});
