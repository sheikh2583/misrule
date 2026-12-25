import { CORRECT, UNKNOWN, findRule, type AnyTopic, type Belief } from '../engine';

/** Live bars showing how strongly each explanation is believed. */
export function BeliefBars({ topic, belief, secret }: { topic: AnyTopic; belief: Belief; secret?: string }) {
  const rows = [...topic.misrules.map(r => r.id), CORRECT, UNKNOWN];
  const top = rows.reduce((a, b) => (belief[b] > belief[a] ? b : a));
  return (
    <ul className="belief" aria-label="How sure the app is of each explanation">
      {rows.map(id => {
        const pc = Math.round(belief[id] * 100);
        return (
          <li key={id} className={id === top ? 'top' : ''}>
            <span className="belief-name">{id === UNKNOWN ? 'Something the app does not know' : findRule(topic, id).name}{secret === id && <em> (you)</em>}</span>
            <span className="belief-bar" aria-hidden="true"><span style={{ width: `${Math.max(belief[id] * 100, 0.6)}%` }} /></span>
            <span className="belief-n">{belief[id] < 0.01 ? 'under 1' : belief[id] > 0.99 ? 'over 99' : pc}%</span>
          </li>
        );
      })}
    </ul>
  );
}
