import { useState } from 'react';
import data from '../data/evaluation.json';
import { RULE_SOURCES, SOURCES, type Strength } from '../data/sources';
import { useNarrow } from '../ui/useNarrow';
import { ALL_TOPICS, findRule, getTopic, type TopicId } from '../engine';

const BLUE = '#2a56c6', GREEN = '#0f8a5f', RED = '#c2182b', AMBER = '#e0a100';
const pc = (x: number) => (x > 0 && x < 0.0005 ? 'under 0.1%' : `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`);
const topicName = (id: string) => getTopic(id as TopicId).title;
const ruleName = (topic: string, rule: string) => findRule(getTopic(topic as TopicId), rule).name;
const STRENGTH: Record<Strength, string> = { observed: 'Seen in students', partial: 'Partly supported', thin: 'Thin' };

export function Evidence() {
  const typical = data.bySlip.find(s => s.slip === data.typicalSlip)!;
  const careless = data.bySlip.at(-1)!;
  const third = data.curve[2];
  const out = data.leaveOut.overall;
  const waver = data.wavering.find(w => w.keeps === 0.7)!;
  const weakest = [...data.leaveOut.byRule].sort((a, b) => a.unclear - b.unclear);
  const hopRange = data.hoppers.map(h => h.wrongRule);
  return (
    <>
      <h1>Does it work?</h1>
      <p className="lead">On simulated students using a rule it knows, it names the right one {pc(typical.adaptive.right)} of the time and a wrong one {pc(typical.adaptive.wrongRule)}. Real students are next.</p>
      <p>That is when they slip on 1 answer in 10. Each simulated student follows one of the app's own rules, or the correct method, and sometimes slips by a near miss such as being one out or losing a sign. That makes this a test of the method, not of how real students think. The app always assumes 1 slip in 10 and is not told the real rate. {(data.students / 2).toLocaleString('en-GB')} simulated checks were run for the tables below, from a fixed seed so anyone can repeat them.</p>

      <h2>Choosing the question matters</h2>
      <p>After three questions, the best guess is right for {pc(third.adaptive)} of simulated students when the app picks the questions, and {pc(third.random)} when they are drawn at random from the same set.</p>
      <Curve />

      <h2>Finding the rule</h2>
      <p>In a full check the app keeps asking until it is sure, and tries to prove itself wrong first. When students slip on 1 answer in 10, it names the right rule for {pc(typical.adaptive.right)} of them after {typical.adaptive.questions.toFixed(1)} questions on average. As students get more careless it says “I cannot tell” more often. It very rarely names the wrong rule, as long as the student really does follow one rule that the app knows. The harder cases are further down.</p>
      <Numbers caption="Simulated students who hold a misrule" head={['How often they slip', 'Right rule named', 'Wrong rule named', 'Could not tell', 'Called secure', 'Questions']}
        rows={data.bySlip.map(s => [s.slip ? pc(s.slip) : 'Never', pc(s.adaptive.right), pc(s.adaptive.wrongRule), pc(s.adaptive.unclear), pc(s.adaptive.secure), s.adaptive.questions.toFixed(1)])} />
      <Numbers caption="By topic, slipping on 1 answer in 10" head={['Topic', 'Right rule named', 'Wrong rule named', 'Questions', 'Printed worksheet']}
        rows={data.byTopic.map((t, i) => [topicName(t.topic), pc(t.adaptive.right), pc(t.adaptive.wrongRule), t.adaptive.questions.toFixed(1), pc(data.worksheet[i].misruleStudents.right)])} />
      <p>The last column is the class worksheet, where everyone gets the same questions. It finds fewer rules than the live check, and leaves more students as “no single rule found”.</p>

      <h2>False alarms</h2>
      <p>Students who use the correct method and only slip were given a misrule {pc(typical.falseAlarm.wrongRule)} of the time when slipping on 1 answer in 10, and {pc(careless.falseAlarm.wrongRule)} when slipping on 3 in 10.</p>

      <h2>Where it goes wrong</h2>
      <p>The hardest test is a student whose rule the app has never met. We removed each misrule in turn and tested students who hold it. “I cannot tell” is the right response. It gave that {pc(out.unclear)} of the time, named some other rule {pc(out.wrongRule)} of the time, and called the student secure {pc(out.secure)} of the time.</p>
      <div className="legend"><span><i style={{ background: BLUE }} />Could not tell (right)</span><span><i style={{ background: AMBER }} />Called secure</span><span><i style={{ background: RED }} />Named another rule</span></div>
      <div className="stacks" role="list" aria-label="What happens when each rule is missing">
        {weakest.slice(0, 12).map(r => (
          <div className="stack-row" role="listitem" key={r.topic + r.rule} title={`Could not tell ${pc(r.unclear)}, called secure ${pc(r.secure)}, named another rule ${pc(r.wrongRule)}`}>
            <span>{ruleName(r.topic, r.rule)}</span>
            <span className="stack" aria-hidden="true">{[[r.unclear, BLUE], [r.secure, AMBER], [r.wrongRule, RED]].map(([v, c], i) => (v as number) > 0 && <span key={i} style={{ flexGrow: v as number, background: c as string }} />)}</span>
            <span>{pc(r.unclear)} right</span>
          </div>
        ))}
      </div>
      <p>These are the 12 weakest of {weakest.length}. Decimals are hard because there are only three possible answers, so different rules often agree. A rule that only shows on one kind of question can also be missed completely if the app does not know to ask that kind.</p>
      <details><summary>All {weakest.length} as a table</summary>
        <div className="scroll" tabIndex={0} role="region" aria-label="Missing rule results">
          <Numbers head={['Missing rule', 'Could not tell', 'Called secure', 'Named another']} rows={weakest.map(r => [ruleName(r.topic, r.rule), pc(r.unclear), pc(r.secure), pc(r.wrongRule)])} />
        </div>
      </details>
      <p style={{ marginTop: 'var(--sq)' }}>Two more hard cases:</p>
      <ul className="plain-list">
        <li>Students who use their misrule only 7 times in 10, and slip on 1 answer in 20, were diagnosed {pc(waver.right)} of the time. {pc(waver.secure)} were wrongly called secure. Real students do waver, and we do not know how often.</li>
        <li>Students who pick a different wrong rule for every question should never be given one. They were, {pc(Math.min(...hopRange))} to {pc(Math.max(...hopRange))} of the time depending on the topic.</li>
      </ul>

      <h2>What this does not show</h2>
      <ul className="plain-list">
        <li>Whether real students follow these rules as neatly. In VanLehn's subtraction data, about 4 in 10 students who made errors had a rule that could be diagnosed. Many of the rest did not.</li>
        <li>Whether a rule found today is still there next week. The same research found that rules often change between tests. That is why the app says “your answers today fit one rule”.</li>
        <li>Whether seeing the contradiction helps students learn. Similar teaching has helped in some studies and depended on the teacher in others.</li>
      </ul>
      <p>The next step is a small classroom trial, described in the project write-up: compare the app's diagnosis with a teacher's interview of the same student, then recheck two weeks later.</p>

      <h2>Where the rules come from</h2>
      <p>Each rule was looked up in published work. Some are better supported than others.</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Sources for each rule">
        <table className="numbers rules-table">
          <thead><tr><th scope="col">Rule</th><th scope="col">Evidence</th><th scope="col">Source</th></tr></thead>
          <tbody>{ALL_TOPICS.flatMap(t => t.misrules.map(r => {
            const s = RULE_SOURCES[t.id][r.id];
            return <tr key={t.id + r.id}><td>{r.name}</td><td>{STRENGTH[s.strength]}{s.note && <small>{s.note}</small>}</td><td>{s.from.map(id => <a key={id} href={`#/evidence`} onClick={e => { e.preventDefault(); const el = document.getElementById(id); el?.scrollIntoView({ block: 'center' }); el?.focus(); }}>{SOURCES.findIndex(x => x.id === id) + 1}</a>)}</td></tr>;
          }))}</tbody>
        </table>
      </div>

      <h2>Sources</h2>
      <p>Every source here was opened. The note says how much of it was read.</p>
      <ol className="sources">
        {SOURCES.map((s, i) => <li key={s.id} id={s.id} tabIndex={-1}><strong>{i + 1}.</strong> <a href={s.url} target="_blank" rel="noreferrer">{s.cite}</a> {s.finding} <span className="quiet">Read: {s.read}.</span></li>)}
      </ol>
    </>
  );
}

function Numbers({ caption, head, rows }: { caption?: string; head: string[]; rows: string[][] }) {
  return (
    <div className="scroll">
      <table className="numbers">
        {caption && <caption>{caption}</caption>}
        <thead><tr>{head.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th scope="row" key={j}>{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Curve() {
  const [at, setAt] = useState<number | null>(null);
  const rows = data.curve;
  const narrow = useNarrow();
  const W = narrow ? 370 : 640, H = narrow ? 270 : 300, L = narrow ? 46 : 52, R = narrow ? 14 : 124, T = 16, B = 46, lo = 0.5;
  const x = (i: number) => L + (i / (rows.length - 1)) * (W - L - R);
  const y = (v: number) => T + ((1 - v) / (1 - lo)) * (H - T - B);
  const path = (k: 'adaptive' | 'random') => rows.map((r, i) => `${i ? 'L' : 'M'}${x(i)} ${y(r[k])}`).join('');
  const last = rows[rows.length - 1];
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const i = Math.round((((e.clientX - b.left) / b.width) * W - L) / ((W - L - R) / (rows.length - 1)));
    setAt(Math.max(0, Math.min(rows.length - 1, i)));
  };
  return (
    <>
      <figure className="chart">
        <figcaption>Right best guess after each question. Simulated students slipping on 1 answer in 10, average of five topics. The scale starts at 50%.</figcaption>
        <div className="legend"><span><i style={{ background: BLUE }} />App picks the question</span><span><i style={{ background: GREEN }} />Picked at random</span></div>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Line chart. App picks: ${pc(rows[0].adaptive)} after one question, ${pc(rows[2].adaptive)} after three. Random: ${pc(rows[0].random)} and ${pc(rows[2].random)}.`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} fontFamily="Andika, sans-serif" fontSize="15" fill="#22304f">
          {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#cfd9e6" /><text x={L - 8} y={y(v) + 5} textAnchor="end">{v * 100}%</text></g>)}
          {rows.map((r, i) => <text key={i} x={x(i)} y={H - 24} textAnchor="middle">{r.questions}</text>)}
          <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle">Questions answered</text>
          {at !== null && <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} stroke="#505d79" />}
          {([['random', GREEN], ['adaptive', BLUE]] as const).map(([k, c]) => (
            <g key={k}><path d={path(k)} fill="none" stroke={c} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
              {(at === null ? [2] : [at]).map(i => <circle key={i} cx={x(i)} cy={y(rows[i][k])} r={5.5} fill={c} stroke="#fff" strokeWidth={2} />)}</g>
          ))}
          {!narrow && <><text x={W - R + 10} y={y(last.adaptive) + 3}>App {pc(last.adaptive)}</text><text x={W - R + 10} y={y(last.random) + 14}>Random {pc(last.random)}</text></>}
        </svg>
        {at !== null && <div className="tooltip" style={{ left: `${Math.min(70, Math.max(30, (x(at) / W) * 100))}%`, bottom: '26%' }}><strong>After {rows[at].questions} {rows[at].questions === 1 ? 'question' : 'questions'}</strong><br />App picks: {pc(rows[at].adaptive)}<br />Random: {pc(rows[at].random)}</div>}
      </figure>
      <details><summary>These numbers as a table</summary><Numbers head={['Questions', 'App picks', 'Random']} rows={rows.map(r => [String(r.questions), pc(r.adaptive), pc(r.random)])} /></details>
    </>
  );
}
