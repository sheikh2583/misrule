import { describe, expect, it } from 'vitest';
import { ALL_TOPICS, applyRule, assess, chooseWorksheet, CORRECT, getTopic, readClass, recheckQuestions, ruleBreaker, type Problem } from '../src/engine';
import { parseRat, rat, roundsTo } from '../src/engine/rational';

const equation = (a: number, b: number, c: number) => ({ topic: 'equations', a, b, c }) as Problem;
const right = (p: Problem, typed: string) => {
  const t = getTopic(p.topic);
  return t.sameAnswer(t.parse(typed, p)!, applyRule(t, CORRECT, p)!.answer);
};

describe('typed decimals', () => {
  it('rounds halves up and never down', () => {
    const typed = (s: string) => parseRat(s)!;
    const ok = (n: number, d: number, s: string) => roundsTo(rat(n, d), typed(s).value, typed(s).places!);
    expect(ok(3, 4, '0.8')).toBe(true);
    expect(ok(3, 4, '0.7')).toBe(false);
    expect(ok(-3, 4, '-0.8')).toBe(true);
    expect(ok(-3, 4, '-0.7')).toBe(false);
    expect(ok(2, 3, '0.67')).toBe(true);
    expect(ok(2, 3, '0.66')).toBe(false);
    expect(ok(2, 3, '-0.67')).toBe(false);
  });

  it('does not mark a badly rounded answer right', () => {
    expect(right(equation(8, 5, 11), '0.75')).toBe(true);
    expect(right(equation(8, 5, 11), '0.7')).toBe(false);
    expect(right(equation(8, 3, 5), '0.2')).toBe(false);
  });

  it('prefers an exact match with a rule to rounding towards the right answer', () => {
    const t = getTopic('fractions');
    const p = t.pool.find(q => t.text(q) === '3/5 + 1/4')!;
    expect(t.sameAnswer(t.parse('0.8', p)!, applyRule(t, 'bigger-bottom', p)!.answer)).toBe(true);
  });

  it('reads every exact decimal misrule answer as itself', () => {
    for (const t of ALL_TOPICS) for (const p of t.pool) for (const r of [t.correct, ...t.misrules]) {
      const a = applyRule(t, r.id, p)?.answer;
      if (a?.kind !== 'num' || 1000 % a.value.d !== 0) continue;
      const typed = String(a.value.n / a.value.d);
      expect(t.sameAnswer(t.parse(typed, p)!, a), `${t.text(p)} typed ${typed}`).toBe(true);
    }
  });
});

it('tests a dropped sign with a question that has a sign to drop', () => {
  const b = ruleBreaker(getTopic('negatives'), 'drop-all-signs');
  expect(b.problem).toMatchObject({ a: -2, op: '-', b: 3 });
  expect(b.score).toBeGreaterThan(0);
});

describe('mixed numbers and spreadsheets', () => {
  const fr = getTopic('fractions'), dec = getTopic('decimals');
  it('reads 1 1/4 as one and a quarter', () => {
    const p = fr.pool.find(q => applyRule(fr, CORRECT, q)!.answer.kind === 'num' && fr.sameAnswer(applyRule(fr, CORRECT, q)!.answer, fr.parse('5/4', q)!))!;
    expect(fr.sameAnswer(fr.parse('1 1/4', p)!, fr.parse('5/4', p)!)).toBe(true);
    expect(fr.sameAnswer(fr.parse('1 1/4', p)!, fr.parse('11/4', p)!)).toBe(false);
  });

  it('keeps quoted names whole and skips heading rows', () => {
    const { pupils } = readClass(fr, 'Student name,Q1,Q2\n"Smith, Amy",2/5,2/7\nName,1,2');
    expect(pupils.map(p => p.name)).toEqual(['Smith, Amy']);
    expect(pupils[0].cells[0].raw).toBe('2/5');
  });

  it('asks about a pasted 0.5 when it could have been 0.50', () => {
    const sheet = chooseWorksheet(dec) as Problem[];
    const i = sheet.findIndex(p => p.topic === 'decimals' && Number(p.left) === Number(p.right));
    const p = sheet[i];
    if (p?.topic !== 'decimals') throw new Error('The sheet has no equal pair');
    const short = String(Number(p.left));
    const row = (by: string, cell: string) => readClass(dec, ['A', ...sheet.map((_, j) => (j === i ? cell : ''))].join(by));
    expect(row('\t', short).pupils[0].cells[i].state).toBe('unreadable');
    expect(row(',', short).pupils[0].cells[i].state).not.toBe('unreadable');
    expect(row('\t', 'same').pupils[0].cells[i].state).toBe('right');
  });
});

describe('a secure result', () => {
  it('is never given to a nearly blank paper', () => {
    for (const t of ALL_TOPICS) {
      const sheet = chooseWorksheet(t) as Problem[];
      const seen = sheet.map(problem => ({ problem, answer: applyRule(t, CORRECT, problem)!.answer }));
      expect(assess(t, seen.slice(0, 2), { final: true }).kind).toBe('unclear');
      expect(assess(t, seen, { final: true }).kind).toBe('secure');
    }
  });
  it('is not given with 3 wrong out of 10', () => {
    const t = getTopic('subtraction');
    const seen = (chooseWorksheet(t) as Problem[]).map((problem, i) => ({ problem, answer: i < 3 ? t.parse(String(700 + i), problem)! : applyRule(t, CORRECT, problem)!.answer }));
    expect(assess(t, seen, { final: true }).kind).toBe('unclear');
  });
});

it('always has three questions for checking again, however many were used', () => {
  for (const t of ALL_TOPICS) for (const r of t.misrules) {
    expect(recheckQuestions(t, r.id, t.pool as Problem[])).toHaveLength(3);
    const first = recheckQuestions(t, r.id, []);
    const second = recheckQuestions(t, r.id, first);
    expect(second).toHaveLength(3);
    expect(second.some(p => first.includes(p))).toBe(false);
  }
});
