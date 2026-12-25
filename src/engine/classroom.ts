import { assess, CORRECT, findRule, fitOf, rulesOf, type AnyTopic, type Response, type Verdict } from './model';
import { chooseWorksheet } from './lessons';
import { seeded, seedFrom } from './random';
import { respond } from './students';
import type { Problem, RuleId } from './types';

export interface Cell { raw: string; response: Response | null; state: 'blank' | 'unreadable' | 'right' | 'match' | 'other' }
export interface Pupil { name: string; cells: Cell[]; verdict: Verdict }
export interface ClassResult { pupils: Pupil[]; problems: string[] }

/** Splits one row, keeping "quoted, cells" whole as spreadsheets write them. */
function splitRow(line: string, by: string): string[] {
  const cells = [''];
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"' && quoted && line[i + 1] === '"') { cells[cells.length - 1] += c; i++; }
    else if (c === '"' && (quoted || !cells[cells.length - 1].trim())) quoted = !quoted;
    else if (c === by && !quoted) cells.push('');
    else cells[cells.length - 1] += c;
  }
  return cells.map(s => s.trim());
}

/** A spreadsheet turns 0.50 into 0.5, so on "0.5 or 0.50" a pasted 0.5 could mean either one. */
const mayHaveLostZero = (p: Problem, raw: string) => p.topic === 'decimals' && Number(p.left) === Number(p.right) && Number(raw) === Number(p.left) && !/\.\d*0$/.test(raw);

/** Reads rows of "name, answer, answer, ..." from a spreadsheet paste or typed text. */
export function readClass(t: AnyTopic, text: string): ClassResult {
  const sheet = chooseWorksheet(t) as Problem[];
  const pupils: Pupil[] = [];
  const problems: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const pasted = line.includes('\t');
    const parts = splitRow(line, pasted ? '\t' : line.includes(';') ? ';' : ',');
    // A heading row from a spreadsheet.
    if (/^((student|pupil|full|first|child)('?s)? ?)?names?$|^(student|pupil)s?$/i.test(parts[0]) || /^(q|question) ?1$/i.test(parts[1] ?? '')) continue;
    const name = parts[0] || `Row ${pupils.length + 1}`;
    if (parts.length === 1) { problems.push(`${name}: no answers found. Put a comma or tab between the name and each answer.`); continue; }
    if (parts.length > sheet.length + 1 && parts.slice(sheet.length + 1).some(Boolean)) problems.push(`${name}: ${parts.length - 1} answers for ${sheet.length} questions. The extra ones were ignored.`);
    const cells: Cell[] = sheet.map((problem, i) => {
      const raw = parts[i + 1] ?? '';
      if (!raw) return { raw, response: null, state: 'blank' };
      const answer = pasted && mayHaveLostZero(problem, raw) ? null : t.parse(raw, problem);
      return answer ? { raw, response: { problem, answer }, state: 'other' } : { raw, response: null, state: 'unreadable' };
    });
    const bad = cells.map((c, i) => (c.state === 'unreadable' ? `question ${i + 1} (“${c.raw}”)` : '')).filter(Boolean);
    if (bad.length) problems.push(`${name}: could not read ${bad.join(', ')}. Treated as blank.`);
    const verdict = assess(t, cells.flatMap(c => (c.response ? [c.response] : [])), { final: true });
    for (const c of cells) if (c.response) {
      if (fitOf(t, CORRECT, c.response) === 'silent') c.state = 'right';
      else if (verdict.ruleId && fitOf(t, verdict.ruleId, c.response) === 'match') c.state = 'match';
    }
    pupils.push({ name, cells, verdict });
  }
  return { pupils, problems };
}

export interface Group { kind: 'misrule' | 'unclear' | 'secure'; ruleId?: RuleId; pupils: Pupil[] }
/** Misrule groups first, largest first, then students who need a closer look, then secure ones. */
export function groupClass(pupils: Pupil[]): Group[] {
  const by = new Map<string, Group>();
  for (const p of pupils) {
    const kind = p.verdict.kind === 'asking' ? 'unclear' : p.verdict.kind;
    const key = p.verdict.ruleId ?? kind;
    if (!by.has(key)) by.set(key, { kind, ruleId: p.verdict.ruleId, pupils: [] });
    by.get(key)!.pupils.push(p);
  }
  const order = { misrule: 0, unclear: 1, secure: 2 };
  return [...by.values()].sort((a, b) => order[a.kind] - order[b.kind] || b.pupils.length - a.pupils.length);
}

const NAMES = ['Amina', 'Bao', 'Chidi', 'Dalia', 'Elif', 'Farid', 'Grace', 'Hugo', 'Ines', 'Jamal', 'Kemi', 'Liam', 'Mina', 'Noor', 'Oskar', 'Priya'];
/** A made-up class for trying the page out. The same one every time. */
export function sampleClass(t: AnyTopic): string {
  const random = seeded(seedFrom(`sample/${t.id}`));
  const [a, b, c] = t.misrules.map(r => r.id);
  const parts: (RuleId | 'mixed')[] = [a, a, a, a, a, b, b, b, c, c, CORRECT, CORRECT, CORRECT, CORRECT, CORRECT, 'mixed'];
  return NAMES.map((name, i) => {
    const part = parts[(i * 7) % parts.length];
    const row = (chooseWorksheet(t) as Problem[]).map(p => {
      const answer = respond(t, p, part === 'mixed' ? { type: 'hopper', slip: 0.3 } : { type: 'rule', rule: part, slip: 0.04 }, random);
      if (answer.kind === 'num') return answer.shown;
      return p.topic === 'decimals' && answer.pick !== 'same' ? p[answer.pick] : 'same';
    });
    return [name, ...row].join(', ');
  }).join('\n');
}

/** What each rule would write for each worksheet question, for marking by eye. */
export const answerKeyTable = (t: AnyTopic) => ({ sheet: chooseWorksheet(t) as Problem[], rules: rulesOf(t).map(r => findRule(t, r.id)) });
