import { sameAnswer } from './answers';
import { applyRule, CORRECT, rulesOf } from './model';
import type { Answer, Clash, Problem, RuleId, Topic, Worked } from './types';

export interface Breaker<P extends Problem = Problem> extends Clash { problem: P; theirs: Worked; right: Worked }

/** The question where this misrule gives its most plainly impossible answer. */
export function ruleBreaker<P extends Problem>(t: Topic<P>, ruleId: RuleId): Breaker<P> {
  let best: Breaker<P> | null = null;
  const chosen = t.misrules.find(r => r.id === ruleId)?.breakWith;
  for (const problem of chosen ? [chosen] : [...t.breakers, ...t.pool]) {
    const theirs = applyRule(t, ruleId, problem), right = applyRule(t, CORRECT, problem);
    if (!theirs || !right) continue;
    const c = t.clash(problem, theirs.answer, right.answer);
    if (c.score > (best?.score ?? 0)) best = { ...c, problem, theirs, right };
  }
  if (!best) throw new Error(`No contradiction found for ${ruleId}`);
  return best;
}

export interface Attempt {
  /** 'rule': what their rule gives. 'right': the right answer. 'other': neither. 'shown': they asked to see it. */
  kind: 'rule' | 'right' | 'other' | 'shown';
  /** The answer to draw, and whether the student gave it themselves. */
  drawn: Answer;
  yours: boolean;
  claim: string;
  because: string;
}

/**
 * The student has used their rule on the rule-breaking question. If what they wrote is plainly impossible,
 * the contradiction is their own. Otherwise the rule's answer is shown, and is never called theirs.
 */
export function tryRule<P extends Problem>(t: Topic<P>, ruleId: RuleId, answer: Answer | null): Attempt {
  const b = ruleBreaker(t, ruleId);
  const kind = !answer ? 'shown' : sameAnswer(answer, b.right.answer) ? 'right' : sameAnswer(answer, b.theirs.answer) ? 'rule' : 'other';
  if (answer && (kind === 'rule' || kind === 'other')) {
    const c = t.clash(b.problem, answer, b.right.answer);
    if (c.claim) return { kind, drawn: answer, yours: true, claim: c.claim, because: c.because };
  }
  const others = (s: string) => s.replace(/Your answer/g, "The rule's answer").replace(/your answer/g, "the rule's answer");
  return { kind, drawn: b.theirs.answer, yours: false, claim: others(b.claim), because: others(b.because) };
}

const wrongUnder = <P extends Problem>(t: Topic<P>, id: RuleId, p: P) => {
  const w = applyRule(t, id, p);
  return !!w && !sameAnswer(w.answer, applyRule(t, CORRECT, p)!.answer);
};

/** Questions that the misrule gets wrong, spread from easy to hard. Only repeats one when new ones run out. */
export function recheckQuestions<P extends Problem>(t: Topic<P>, ruleId: RuleId, used: P[], count = 3): P[] {
  const seen = new Set(used.map(t.text));
  const usable = [...t.pool, ...(t.spares ?? [])].filter(p => wrongUnder(t, ruleId, p));
  const fresh = usable.filter(p => !seen.has(t.text(p)));
  if (fresh.length <= count) return [...fresh, ...usable.filter(p => !fresh.includes(p))].slice(0, count);
  const gap = fresh.length / count;
  return Array.from({ length: count }, (_, i) => fresh[Math.floor(i * gap)]);
}

const sheets = new WeakMap<object, Problem[]>();
/**
 * A fixed set of questions for a whole class. Added one at a time, each time taking the question that
 * separates the most pairs of rules that are not yet well separated. Telling a misrule from the correct
 * method counts most, since a rule needs three wrong answers before it is named. No kind of question may
 * take up much more than its share, so the sheet still looks like ordinary practice.
 */
export function chooseWorksheet<P extends Problem>(t: Topic<P>): P[] {
  const known = sheets.get(t);
  if (known) return known as P[];
  const ids = rulesOf(t).map(r => r.id);
  const pairs = ids.flatMap((a, i) => ids.slice(i + 1).map(b => ({ a, b, times: 0 })));
  const differ = (p: P, a: RuleId, b: RuleId) => {
    const x = applyRule(t, a, p), y = applyRule(t, b, p);
    return !!x && !!y && !sameAnswer(x.answer, y.answer);
  };
  const picked: P[] = [];
  const kinds = new Set(t.pool.map(t.family)).size;
  let share = Math.ceil(t.worksheetSize / kinds) + 1;
  while (picked.length < t.worksheetSize) {
    let best: P | null = null, bestScore = -1;
    for (const p of t.pool) {
      if (picked.includes(p) || picked.filter(x => t.family(x) === t.family(p)).length >= share) continue;
      // A small push towards kinds of question the sheet does not have yet.
      let score = picked.some(x => t.family(x) === t.family(p)) ? 0 : 6;
      for (const x of pairs) if (differ(p, x.a, x.b)) score += (x.a === CORRECT ? [8, 8, 8, 3] : [8, 4, 2])[x.times] ?? 0.1;
      if (score > bestScore) { best = p; bestScore = score; }
    }
    if (!best) {
      if (picked.length === t.pool.length) break;
      share++;
      continue;
    }
    for (const x of pairs) if (differ(best, x.a, x.b)) x.times++;
    picked.push(best);
  }
  const sheet = t.pool.filter(p => picked.includes(p));
  sheets.set(t, sheet);
  return sheet;
}
