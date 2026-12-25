import { describe, expect, it } from 'vitest';
import { ALL_TOPICS, applyRule, chooseWorksheet, getTopic, groupClass, readClass, sampleClass, type Problem } from '../src/engine';

const fr = getTopic('fractions');
const row = (name: string, rule: string, sep = ', ') => [name, ...(chooseWorksheet(fr) as Problem[]).map(p => { const a = applyRule(fr, rule, p)!.answer; return a.kind === 'num' ? a.shown : ''; })].join(sep);

describe('reading a class', () => {
  it('sorts students by rule', () => {
    const { pupils, problems } = readClass(fr, [row('A', 'add-across'), row('B', 'correct'), row('C', 'add-across')].join('\n'));
    expect(problems).toEqual([]);
    expect(groupClass(pupils).map(g => [g.ruleId ?? g.kind, g.pupils.map(p => p.name)])).toEqual([['add-across', ['A', 'C']], ['secure', ['B']]]);
  });
  it('accepts a spreadsheet paste with a heading row', () => {
    const { pupils } = readClass(fr, `Name\tQ1\tQ2\n${row('A', 'bigger-bottom', '\t')}`);
    expect(pupils.map(p => p.verdict.ruleId)).toEqual(['bigger-bottom']);
  });
  it('says what it could not read, and never guesses from it', () => {
    const { pupils, problems } = readClass(fr, 'A, ?, 2/5, \nB');
    expect(problems.length).toBe(2);
    expect(pupils[0].cells[0].state).toBe('unreadable');
    expect(pupils[0].cells[2].state).toBe('blank');
    expect(pupils[0].verdict.kind).toBe('unclear');
  });
  it('does not call an empty paper secure', () => {
    expect(readClass(fr, 'A, , , ').pupils[0].verdict.kind).toBe('unclear');
  });
  it('reads decimals written out as the bigger number', () => {
    const d = getTopic('decimals');
    const p: Problem = { topic: 'decimals', left: '0.5', right: '0.50' };
    expect(d.parse('0.5', p)).toEqual({ kind: 'pick', pick: 'left' });
    expect(d.parse('0.50', p)).toEqual({ kind: 'pick', pick: 'right' });
    expect(d.parse('same', p)).toEqual({ kind: 'pick', pick: 'same' });
    expect(d.parse('0.7', p)).toBeNull();
  });
  it('the made-up class is the same every time and has at least three groups', () => {
    for (const t of ALL_TOPICS) {
      expect(sampleClass(t)).toBe(sampleClass(t));
      const r = readClass(t, sampleClass(t));
      expect(r.problems).toEqual([]);
      expect(groupClass(r.pupils).length, t.id).toBeGreaterThanOrEqual(3);
    }
  });
});
