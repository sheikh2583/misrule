/**
 * Evaluation on simulated students. No real student took part.
 *
 *   npm run eval                 the published seed, writes src/data/evaluation.json and docs/evaluation.md
 *   npm run eval -- --seed 7     another seed, prints only
 *
 * The simulated students are not built from the same assumptions as the diagnosis: their slips are
 * near misses (one out, lost sign) while the model spreads slips evenly, and it always assumes a 10%
 * slip rate whatever the student's real one is.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import {
  ALL_TOPICS, answerKey, assess, bestQuestions, chooseWorksheet, CORRECT, posterior, respond, seeded, seedFrom, SETTINGS,
  type AnyTopic, type Problem, type Response, type Student,
} from '../src/engine';

const args = process.argv.slice(2);
const flag = (n: string) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args[i + 1]; };
const PUBLISHED_SEED = 20261226;
const seed = Number(flag('seed') ?? PUBLISHED_SEED);
const N = Number(flag('n') ?? 200);
const SLIPS = [0, 0.05, 0.1, 0.2, 0.3];
const TYPICAL = 0.1;
const LENGTHS = 10;

type Policy = 'adaptive' | 'random';
interface Tally { runs: number; right: number; wrongRule: number; unclear: number; secure: number; questions: number }
const blank = (): Tally => ({ runs: 0, right: 0, wrongRule: 0, unclear: 0, secure: 0, questions: 0 });
const merge = (ts: Tally[]) => ts.reduce((s, t) => { for (const k of Object.keys(s) as (keyof Tally)[]) s[k] += t[k]; return s; }, blank());

/** The choice of question depends only on which answers were given, so it can be remembered. */
const memo = new Map<string, Problem[]>();
let modelId = 0;
const ids = new WeakMap<object, number>();
function best(t: AnyTopic, seen: Response[]): Problem[] {
  if (!ids.has(t)) ids.set(t, modelId++);
  const key = `${ids.get(t)}|${seen.map(r => `${t.text(r.problem)}=${answerKey(r.answer)}`).sort().join(';')}`;
  let got = memo.get(key);
  if (!got) memo.set(key, (got = bestQuestions(t, seen).map(s => s.p)));
  return got;
}

function pickQuestion(t: AnyTopic, seen: Response[], policy: Policy, random: () => number): Problem {
  const from = policy === 'adaptive' ? best(t, seen) : t.pool.filter((p: Problem) => !seen.some(r => r.problem === p));
  return from[Math.floor(random() * from.length)];
}

/** One simulated student taking the real check. `model` can lack the student's rule; `world` never does. */
function sit(world: AnyTopic, model: AnyTopic, who: Student, policy: Policy, random: () => number) {
  const seen: Response[] = [];
  let v = assess(model, seen);
  while (!v.done) {
    const problem = pickQuestion(model, seen, policy, random);
    seen.push({ problem, answer: respond(world, problem, who, random) });
    v = assess(model, seen);
  }
  return { v, n: seen.length };
}

function score(tally: Tally, kind: string, ruleId: string | undefined, truth: string | null, n: number) {
  tally.runs++;
  tally.questions += n;
  if (kind === 'misrule') { if (ruleId === truth) tally.right++; else tally.wrongRule++; }
  else if (kind === 'secure') { tally.secure++; if (truth === CORRECT) tally.right++; }
  else { tally.unclear++; if (truth === null) tally.right++; }
}

const stream = (label: string) => seeded(seedFrom(`${seed}/${label}`));
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const round = (x: number, d = 4) => Number(x.toFixed(d));
function wilson(k: number, n: number) {
  const z = 1.96, p = k / n, m = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / m, half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / m;
  return { low: round(mid - half), high: round(mid + half) };
}
const rates = (t: Tally) => ({
  runs: t.runs, right: round(t.right / t.runs), wrongRule: round(t.wrongRule / t.runs), unclear: round(t.unclear / t.runs), secure: round(t.secure / t.runs), questions: round(t.questions / t.runs, 2), interval: wilson(t.right, t.runs),
});

const started = Date.now();
const mainCells: { topic: string; rule: string; slip: number; policy: Policy; t: Tally }[] = [];
const confusions = new Map<string, number>();
for (const t of ALL_TOPICS) for (const policy of ['adaptive', 'random'] as Policy[]) for (const slip of SLIPS) for (const rule of [CORRECT, ...t.misrules.map(r => r.id)]) {
  const random = stream(`main/${t.id}/${policy}/${slip}/${rule}`);
  const tally = blank();
  for (let i = 0; i < N; i++) {
    const { v, n } = sit(t, t, { type: 'rule', rule, slip }, policy, random);
    score(tally, v.kind, v.ruleId, rule, n);
    if (policy === 'adaptive' && slip === TYPICAL && v.kind === 'misrule' && v.ruleId !== rule) {
      const k = `${t.id}|${rule}|${v.ruleId}`;
      confusions.set(k, (confusions.get(k) ?? 0) + 1);
    }
  }
  mainCells.push({ topic: t.id, rule, slip, policy, t: tally });
}
const pickCells = (f: (c: (typeof mainCells)[number]) => boolean) => rates(merge(mainCells.filter(f).map(c => c.t)));

// Best guess after a fixed number of questions, with no early stopping.
const curve = Array.from({ length: LENGTHS }, (_, i) => ({ questions: i + 1, adaptive: 0, random: 0 }));
const curveByTopic: Record<string, typeof curve> = {};
for (const t of ALL_TOPICS) {
  const rows = Array.from({ length: LENGTHS }, (_, i) => ({ questions: i + 1, adaptive: 0, random: 0 }));
  const truths = [CORRECT, ...t.misrules.map(r => r.id)];
  for (const policy of ['adaptive', 'random'] as Policy[]) {
    const random = stream(`curve/${t.id}/${policy}`);
    for (const rule of truths) for (let i = 0; i < N; i++) {
      const seen: Response[] = [];
      for (let q = 0; q < LENGTHS; q++) {
        const problem = pickQuestion(t, seen, policy, random);
        seen.push({ problem, answer: respond(t, problem, { type: 'rule', rule, slip: TYPICAL }, random) });
        const b = posterior(t, seen);
        const guess = truths.reduce((x, y) => (b[y] > b[x] ? y : x));
        if (guess === rule) rows[q][policy] += 1 / (truths.length * N);
      }
    }
  }
  curveByTopic[t.id] = rows.map(r => ({ questions: r.questions, adaptive: round(r.adaptive), random: round(r.random) }));
}
for (const [i, row] of curve.entries()) for (const k of ['adaptive', 'random'] as Policy[]) row[k] = round(mean(Object.values(curveByTopic).map(r => r[i][k])));

// The printed worksheet: same questions for everyone.
const worksheet = ALL_TOPICS.map(t => {
  const sheet = chooseWorksheet(t) as Problem[];
  const tally = blank(), careless = blank();
  for (const rule of [CORRECT, ...t.misrules.map(r => r.id)]) {
    const random = stream(`sheet/${t.id}/${rule}`);
    for (let i = 0; i < N; i++) {
      const v = assess(t, sheet.map(problem => ({ problem, answer: respond(t, problem, { type: 'rule', rule, slip: TYPICAL }, random) })), { final: true });
      score(rule === CORRECT ? careless : tally, v.kind, v.ruleId, rule, sheet.length);
    }
  }
  return { topic: t.id, misruleStudents: rates(tally), correctStudents: rates(careless) };
});

// The student's own rule is taken out of the model. The honest answer is "I do not know".
const leaveOut = ALL_TOPICS.flatMap(t => t.misrules.map(left => {
  const model: AnyTopic = { ...t, misrules: t.misrules.filter(r => r.id !== left.id) };
  const random = stream(`leave/${t.id}/${left.id}`);
  const tally = blank();
  const named: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const { v, n } = sit(t, model, { type: 'rule', rule: left.id, slip: TYPICAL }, 'adaptive', random);
    score(tally, v.kind, v.ruleId, null, n);
    if (v.ruleId) named[v.ruleId] = (named[v.ruleId] ?? 0) + 1;
  }
  const top = Object.entries(named).sort((a, b) => b[1] - a[1])[0];
  // Would the missing rule ever have looked different from its closest neighbour?
  return { topic: t.id, rule: left.id, tally, ...rates(tally), mostNamed: top ? { rule: top[0], share: round(top[1] / N) } : null };
}));

// Students who hold the misrule but do not use it every time.
const wavering = [1, 0.9, 0.8, 0.7, 0.6, 0.5].map(keeps => {
  const tallies = ALL_TOPICS.flatMap(t => t.misrules.map(r => {
    const random = stream(`waver/${t.id}/${r.id}/${keeps}`);
    const tally = blank();
    for (let i = 0; i < N; i++) { const { v, n } = sit(t, t, { type: 'rule', rule: r.id, slip: 0.05, keeps }, 'adaptive', random); score(tally, v.kind, v.ruleId, r.id, n); }
    return tally;
  }));
  return { keeps, ...rates(merge(tallies)) };
});

// Students with no single rule at all. Naming any misrule here is a mistake.
const hoppers = ALL_TOPICS.map(t => {
  const random = stream(`hop/${t.id}`);
  const tally = blank();
  for (let i = 0; i < N * 5; i++) { const { v, n } = sit(t, t, { type: 'hopper', slip: TYPICAL }, 'adaptive', random); score(tally, v.kind, v.ruleId, null, n); }
  return { topic: t.id, ...rates(tally) };
});

const isMis = (c: { rule: string }) => c.rule !== CORRECT;
const result = {
  about: 'Simulated students only. No real students took part.',
  seed, runsPerGroup: N, settings: SETTINGS, typicalSlip: TYPICAL,
  students: mainCells.reduce((s, c) => s + c.t.runs, 0),
  pools: ALL_TOPICS.map(t => ({ topic: t.id, misrules: t.misrules.length, pool: t.pool.length, maxQuestions: t.maxQuestions })),
  bySlip: SLIPS.map(slip => ({
    slip,
    adaptive: pickCells(c => isMis(c) && c.slip === slip && c.policy === 'adaptive'),
    random: pickCells(c => isMis(c) && c.slip === slip && c.policy === 'random'),
    falseAlarm: pickCells(c => !isMis(c) && c.slip === slip && c.policy === 'adaptive'),
  })),
  byTopic: ALL_TOPICS.map(t => ({
    topic: t.id,
    adaptive: pickCells(c => isMis(c) && c.topic === t.id && c.slip === TYPICAL && c.policy === 'adaptive'),
    random: pickCells(c => isMis(c) && c.topic === t.id && c.slip === TYPICAL && c.policy === 'random'),
    falseAlarm: SLIPS.map(slip => ({ slip, ...pickCells(c => !isMis(c) && c.topic === t.id && c.slip === slip && c.policy === 'adaptive') })),
  })),
  byRule: ALL_TOPICS.flatMap(t => t.misrules.map(r => ({ topic: t.id, rule: r.id, ...pickCells(c => c.topic === t.id && c.rule === r.id && c.slip === TYPICAL && c.policy === 'adaptive') }))),
  confusions: [...confusions].map(([k, n]) => { const [topic, truth, named] = k.split('|'); return { topic, truth, named, share: round(n / N) }; }).sort((a, b) => b.share - a.share).slice(0, 8),
  curve, curveByTopic, worksheet,
  leaveOut: { overall: rates(merge(leaveOut.map(l => l.tally))), byRule: leaveOut.map(({ tally: _, ...r }) => r) },
  wavering, hoppers,
};

const pc = (x: number) => `${(100 * x).toFixed(1)}%`;
const table = (head: string[], rows: (string | number)[][]) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');
const md = `# Evaluation on simulated students

Generated by \`npm run eval\` with seed ${seed}. Do not edit by hand.

**No real students took part.** Each simulated student follows one rule and sometimes slips. A slip is a near miss such as an answer that is one out or has lost its sign. The model does not know that. It assumes slips are spread evenly, and assumes a ${pc(SETTINGS.slip)} slip rate whatever the real one is. These numbers show whether the method works when its main idea holds. They do not show how often real students behave like this. Settings were chosen on seeds 7, 8 and 2026. An earlier version was run on seed 20261225. A code review then led to fixes, including a stricter test before calling a student secure, so the next version was run on this new seed. A later review found that tapping one decimals button every time could earn a rule. The app now needs answers on two different buttons before it names one, and this seed was run again with that change. Nothing was tuned on it.

${N} students per rule, per slip rate, per way of choosing questions.

## Finding the misrule, by slip rate

${table(['Slip rate', 'Found (adaptive)', 'Questions', 'Found (random)', 'Questions', 'Wrong rule named (adaptive)', 'Said it did not know (adaptive)', 'Missed, called secure (adaptive)'], result.bySlip.map(r => [pc(r.slip), pc(r.adaptive.right), r.adaptive.questions, pc(r.random.right), r.random.questions, pc(r.adaptive.wrongRule), pc(r.adaptive.unclear), pc(r.adaptive.secure)]))}

Random choice stops by the same rules as adaptive choice, including the need for one question the rule gets right. Those rules were designed with adaptive choice in mind, so part of the gap in this table comes from random questions taking longer to meet them. The fixed-length table further down has no stopping rules and is the fairer comparison.

## By topic, at a ${pc(TYPICAL)} slip rate

${table(['Topic', 'Found (adaptive)', 'Questions', 'Found (random)', 'Questions', 'Wrong rule named (adaptive)'], result.byTopic.map(r => [r.topic, pc(r.adaptive.right), r.adaptive.questions, pc(r.random.right), r.random.questions, pc(r.adaptive.wrongRule)]))}

## Best guess after a fixed number of questions

Includes students who use the correct method. ${pc(TYPICAL)} slip rate, average of the five topics.

${table(['Questions', 'Adaptive', 'Random'], curve.map(r => [r.questions, pc(r.adaptive), pc(r.random)]))}

## False alarms

Students who use the correct method and only slip. A false alarm is any misrule being named.

${table(['Topic', ...SLIPS.map(s => `${pc(s)} slips`)], [...result.byTopic.map(r => [r.topic, ...r.falseAlarm.map(f => pc(f.wrongRule))]), ['All topics', ...result.bySlip.map(r => pc(r.falseAlarm.wrongRule))]])}

## When the student's rule is missing from the model

Each misrule is removed in turn, then tested with students who hold it. "Did not know" is the right outcome.

Overall: did not know ${pc(result.leaveOut.overall.unclear)}, named a different misrule ${pc(result.leaveOut.overall.wrongRule)}, called secure ${pc(result.leaveOut.overall.secure)}.

${table(['Topic', 'Missing rule', 'Did not know', 'Named another rule', 'Called secure', 'Most often named'], result.leaveOut.byRule.map(r => [r.topic, r.rule, pc(r.unclear), pc(r.wrongRule), pc(r.secure), r.mostNamed ? `${r.mostNamed.rule} (${pc(r.mostNamed.share)})` : 'none']))}

## Students who do not use their misrule every time

5% slip rate. The rest of the time they use the correct method.

${table(['Uses the misrule', 'Found', 'Wrong rule named', 'Did not know', 'Called secure', 'Questions'], wavering.map(r => [pc(r.keeps), pc(r.right), pc(r.wrongRule), pc(r.unclear), pc(r.secure), r.questions]))}

## Students with no single rule

They pick a misrule at random for every question, so any named misrule is a mistake.

${table(['Topic', 'Did not know', 'Named a misrule', 'Called secure'], hoppers.map(r => [r.topic, pc(r.unclear), pc(r.wrongRule), pc(r.secure)]))}

## The printed worksheet

One fixed sheet for everyone, ${pc(TYPICAL)} slip rate.

${table(['Topic', 'Questions', 'Misrule found', 'Wrong rule named', 'False alarms on correct students'], worksheet.map(r => [r.topic, r.misruleStudents.questions, pc(r.misruleStudents.right), pc(r.misruleStudents.wrongRule), pc(r.correctStudents.wrongRule)]))}

## Every misrule, at a ${pc(TYPICAL)} slip rate

${table(['Topic', 'Misrule', 'Found', 'Wrong rule named', 'Did not know', 'Called secure', 'Questions'], result.byRule.map(r => [r.topic, r.rule, pc(r.right), pc(r.wrongRule), pc(r.unclear), pc(r.secure), r.questions]))}
`;

if (seed === PUBLISHED_SEED && !args.includes('--dry')) {
  mkdirSync('src/data', { recursive: true });
  writeFileSync('src/data/evaluation.json', JSON.stringify(result, null, 1) + '\n');
  writeFileSync('docs/evaluation.md', md);
}
console.log(md);
console.log(`${((Date.now() - started) / 1000).toFixed(1)} s`);
