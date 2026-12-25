import { answerKey, carryOut, sameAnswer } from './answers';
import type { Answer, Problem, Rule, RuleId, Topic, Worked } from './types';

/**
 * Settings for the diagnosis. They were adjusted on development seeds (7, 8 and 2026) and then left alone
 * for the published seed. The app, the worksheet and the evaluation script all use these values.
 */
export const SETTINGS = {
  /** Chance that a student following a rule writes something else. */
  slip: 0.1,
  priorCorrect: 0.35,
  priorUnknown: 0.1,
  /** Chance that a student with a pattern we do not know still gets a typed answer right. */
  unknownRight: 0.35,
  /** Belief needed before the app says anything definite. */
  sure: 0.9,
  /** Share of the wrong answers a misrule must explain before it is named. */
  minShare: 0.75,
  /** Wrong answers that must match a misrule before it is named. */
  minMatches: 3,
  /** Questions needed before a misrule is named, so there is time to try to prove it wrong. */
  minNaming: 4,
  /** Questions needed before the app says "secure" or "I do not know". */
  minQuestions: 5,
  /** Share of answers that must be right before the app says "secure". */
  minRight: 0.75,
} as const;

export const CORRECT = 'correct';
export const UNKNOWN = 'unknown';

export interface Response<P extends Problem = Problem> { problem: P; answer: Answer }
export type Belief = Record<RuleId, number>;

export interface Verdict {
  kind: 'asking' | 'misrule' | 'secure' | 'unclear';
  done: boolean;
  /** Set only when `kind` is 'misrule'. */
  ruleId?: RuleId;
  /** Wrong answers that match the leading misrule. */
  matches: number;
  belief: Belief;
  /** Misrules in order of belief. */
  leading: { id: RuleId; p: number }[];
}

export type AnyTopic = Topic<any>;

export const rulesOf = <P extends Problem>(t: Topic<P>): Rule<P>[] => [t.correct, ...t.misrules];
export function findRule<P extends Problem>(t: Topic<P>, id: RuleId): Rule<P> {
  const r = rulesOf(t).find(x => x.id === id);
  if (!r) throw new Error(`No rule called ${id} in ${t.id}`);
  return r;
}

const caches = new WeakMap<object, Map<string, Worked | null>>();
/** Carries out a rule on a problem, using the correct method where the rule has nothing to say. */
export function applyRule<P extends Problem>(t: Topic<P>, id: RuleId, p: P): Worked | null {
  const rule = findRule(t, id);
  let cache = caches.get(rule);
  if (!cache) caches.set(rule, (cache = new Map()));
  const key = t.text(p);
  let w = cache.get(key);
  if (w === undefined) cache.set(key, (w = carryOut(t.correct, rule, p)));
  return w;
}

const keyCaches = new WeakMap<object, WeakMap<object, Record<RuleId, string | null>>>();
/** The answer each rule gives to a problem, as a comparable key. */
function keysFor(t: AnyTopic, p: Problem): Record<RuleId, string | null> {
  let cache = keyCaches.get(t);
  if (!cache) keyCaches.set(t, (cache = new WeakMap()));
  let keys = cache.get(p);
  if (!keys) {
    keys = {};
    for (const r of rulesOf(t)) {
      const w = applyRule(t, r.id, p);
      keys[r.id] = w ? answerKey(w.answer) : null;
    }
    cache.set(p, keys);
  }
  return keys;
}
const keyFor = (t: AnyTopic, id: RuleId, p: Problem) => keysFor(t, p)[id];

/** P(answer | rule). A slip is spread evenly over the other answers a student could plausibly write. */
function chance(t: AnyTopic, id: RuleId, p: Problem, key: string, rightKey: string | null): number {
  if (id === UNKNOWN) {
    if (t.spread <= 3) return 1 / t.spread;
    return key === rightKey ? SETTINGS.unknownRight : (1 - SETTINGS.unknownRight) / (t.spread - 1);
  }
  const own = keyFor(t, id, p);
  if (own === null) return 1 / t.spread;
  return key === own ? 1 - SETTINGS.slip : SETTINGS.slip / (t.spread - 1);
}

function prior(t: AnyTopic): Belief {
  const b: Belief = { [CORRECT]: SETTINGS.priorCorrect, [UNKNOWN]: SETTINGS.priorUnknown };
  for (const r of t.misrules) b[r.id] = (1 - SETTINGS.priorCorrect - SETTINGS.priorUnknown) / t.misrules.length;
  return b;
}

function normalise(b: Belief): Belief {
  const total = Object.values(b).reduce((s, x) => s + x, 0);
  return Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v / total]));
}

export function posterior(t: AnyTopic, seen: Response[]): Belief {
  let b = prior(t);
  for (const r of seen) {
    const key = answerKey(r.answer), rightKey = keyFor(t, CORRECT, r.problem);
    b = normalise(Object.fromEntries(Object.entries(b).map(([id, v]) => [id, v * chance(t, id, r.problem, key, rightKey)])));
  }
  return b;
}

export type Fit = 'match' | 'silent' | 'against';
/**
 * How one answer bears on a misrule. 'match' is a wrong answer the rule predicts, 'silent' is a right
 * answer the rule also predicts, and 'against' is anything else.
 */
export function fitOf(t: AnyTopic, ruleId: RuleId, r: Response): Fit {
  const w = applyRule(t, ruleId, r.problem), right = applyRule(t, CORRECT, r.problem)!;
  if (!w || !sameAnswer(w.answer, r.answer)) return 'against';
  return sameAnswer(w.answer, right.answer) ? 'silent' : 'match';
}

/** True when some question in the pool is one this misrule gets right. */
const hasLimits = (t: AnyTopic, id: RuleId) => t.pool.some((p: Problem) => keyFor(t, id, p) === keyFor(t, CORRECT, p));

/**
 * Most misrules only go wrong on some questions. Before naming one, the student must have got a question
 * right that the rule says they should. Otherwise a wider misrule could be mistaken for a narrow one.
 */
const limitsTested = (t: AnyTopic, id: RuleId, seen: Response[]) => !hasLimits(t, id) || seen.some(r => fitOf(t, id, r) === 'silent');

/** Buttons rather than a typed answer, so someone can tap the same one every time without reading. */
const hasButtons = (t: AnyTopic) => t.spread <= 3;
const followed = (t: AnyTopic, id: RuleId, seen: Response[]) => new Set(seen.map(r => answerKey(r.answer)).filter((k, i) => k === keyFor(t, id, seen[i].problem)));

/**
 * Tapping one button over and over also fits some rules. A rule only counts as followed once it has led
 * the student to at least two different buttons.
 */
const buttonsVaried = (t: AnyTopic, id: RuleId, seen: Response[]) => !hasButtons(t) || followed(t, id, seen).size >= 2;

/** What can be said so far. `final` means there will be no more questions, as with a worksheet. */
export function assess(t: AnyTopic, seen: Response[], opts: { final?: boolean } = {}): Verdict {
  const belief = posterior(t, seen);
  const leading = t.misrules.map(r => ({ id: r.id, p: belief[r.id] })).sort((a, b) => b.p - a.p);
  const top = leading[0];
  const matches = top ? seen.filter(r => fitOf(t, top.id, r) === 'match').length : 0;
  const wrong = seen.filter(r => answerKey(r.answer) !== keyFor(t, CORRECT, r.problem)).length;
  const explains = matches >= SETTINGS.minMatches && matches >= SETTINGS.minShare * wrong;
  const base = { matches, belief, leading };
  if (top && top.p >= SETTINGS.sure && explains && buttonsVaried(t, top.id, seen) && (opts.final || (seen.length >= SETTINGS.minNaming && limitsTested(t, top.id, seen)))) return { ...base, kind: 'misrule', ruleId: top.id, done: true };
  const last = opts.final || seen.length >= t.maxQuestions;
  if (seen.length >= SETTINGS.minQuestions || last) {
    const enough = seen.length >= SETTINGS.minQuestions && wrong <= (1 - SETTINGS.minRight) * seen.length;
    if (belief[CORRECT] >= SETTINGS.sure && enough && buttonsVaried(t, CORRECT, seen)) return { ...base, kind: 'secure', done: true };
    if (belief[UNKNOWN] >= SETTINGS.sure) return { ...base, kind: 'unclear', done: true };
  }
  return last ? { ...base, kind: 'unclear', done: true } : { ...base, kind: 'asking', done: false };
}

const bits = (p: number) => (p > 0 ? -p * Math.log2(p) : 0);
const entropy = (b: Belief) => Object.values(b).reduce((s, p) => s + bits(p), 0);

/** Expected drop in uncertainty, in bits, from asking one question. */
export function informationGain(t: AnyTopic, belief: Belief, p: Problem): number {
  const rightKey = keyFor(t, CORRECT, p);
  const keys = new Set(rulesOf(t).map(r => keyFor(t, r.id, p)).filter((k): k is string => k !== null));
  const ids = Object.keys(belief);
  const outcomes = [...keys].map(k => ids.map(id => belief[id] * chance(t, id, p, k, rightKey)));
  // Everything nobody predicted goes in one last outcome.
  outcomes.push(ids.map((id, i) => Math.max(0, belief[id] - outcomes.reduce((s, o) => s + o[i], 0))));
  let after = 0;
  for (const o of outcomes) {
    const total = o.reduce((s, x) => s + x, 0);
    if (total > 1e-12) after += total * o.reduce((s, x) => s + bits(x / total), 0);
  }
  return entropy(belief) - after;
}

export interface Choice<P extends Problem = Problem> {
  problem: P;
  gain: number;
  /** What each remaining explanation says the student will write. */
  splits: { answer: Answer; ruleIds: RuleId[] }[];
}

/** The unasked questions expected to settle the most, all within a hair of the best one. */
export function bestQuestions<P extends Problem>(t: Topic<P>, seen: Response<P>[]): { p: P; gain: number }[] {
  const asked = new Set(seen.map(r => t.text(r.problem)));
  let left = t.pool.filter(p => !asked.has(t.text(p)));
  if (!left.length) return [];
  const v = assess(t, seen);
  const top = v.leading[0];
  if (top?.p >= SETTINGS.sure) {
    // Nearly sure of a rule, so try to prove it wrong. Move to a kind of question not asked yet, and
    // make sure there are enough questions that the rule would get wrong.
    const kinds = new Set(seen.map(r => t.family(r.problem)));
    const telling = left.filter(p => keyFor(t, top.id, p) !== keyFor(t, CORRECT, p));
    const newKind = left.filter(p => !kinds.has(t.family(p)));
    const both = telling.filter(p => !kinds.has(t.family(p)));
    const quiet = left.filter(p => !telling.includes(p));
    const newQuiet = quiet.filter(p => !kinds.has(t.family(p)));
    if (v.matches >= SETTINGS.minMatches && !limitsTested(t, top.id, seen) && quiet.length) left = newQuiet.length ? newQuiet : quiet;
    else if (both.length) left = both;
    else if (v.matches < SETTINGS.minMatches && telling.length) left = telling;
    else if (newKind.length) left = newKind;
    if (!buttonsVaried(t, top.id, seen)) {
      // One button so far, so ask something where this rule leads to another one.
      const used = followed(t, top.id, seen);
      const another = (ps: P[]) => ps.filter(p => !used.has(keyFor(t, top.id, p) ?? ''));
      left = [left, telling, quiet].map(another).find(ps => ps.length) ?? left;
    }
  }
  const scored = left.map(p => ({ p, gain: informationGain(t, v.belief, p) }));
  const best = Math.max(...scored.map(s => s.gain));
  return scored.filter(s => s.gain >= best - 0.02);
}

/** Picks the next question. `random` only chooses between near-ties; without it the easiest wins. */
export function nextQuestion<P extends Problem>(t: Topic<P>, seen: Response<P>[], random?: () => number): Choice<P> | null {
  const close = bestQuestions(t, seen);
  if (!close.length) return null;
  const chosen = close[random ? Math.floor(random() * close.length) : 0];
  return { problem: chosen.p, gain: chosen.gain, splits: splitsFor(t, chosen.p) };
}

export function splitsFor<P extends Problem>(t: Topic<P>, p: P): Choice['splits'] {
  const out = new Map<string, { answer: Answer; ruleIds: RuleId[] }>();
  for (const r of rulesOf(t)) {
    const w = applyRule(t, r.id, p);
    if (!w) continue;
    const k = answerKey(w.answer);
    const at = out.get(k);
    if (at) at.ruleIds.push(r.id); else out.set(k, { answer: w.answer, ruleIds: [r.id] });
  }
  return [...out.values()];
}

/** For a single answer: is it right, and which misrules would have produced it? */
export function explain<P extends Problem>(t: Topic<P>, p: P, answer: Answer) {
  const right = applyRule(t, CORRECT, p)!;
  const rules = t.misrules
    .map(rule => ({ rule, worked: applyRule(t, rule.id, p) }))
    .filter((x): x is { rule: Rule<P>; worked: Worked } => !!x.worked && sameAnswer(x.worked.answer, answer));
  return { isCorrect: sameAnswer(right.answer, answer), right, rules };
}
