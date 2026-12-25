import { expect, it } from 'vitest';
import data from '../src/data/evaluation.json';
import { RULE_SOURCES, SOURCES } from '../src/data/sources';
import { ALL_TOPICS, SETTINGS } from '../src/engine';

it('every misrule has a source that is on the list', () => {
  for (const t of ALL_TOPICS) for (const r of t.misrules) {
    const s = RULE_SOURCES[t.id][r.id];
    expect(s, r.id).toBeDefined();
    for (const id of s.from) expect(SOURCES.some(x => x.id === id), id).toBe(true);
  }
});
it('the published results match the engine in this repository', () => {
  expect(data.settings).toEqual(SETTINGS);
  expect(data.pools.map(p => [p.topic, p.misrules, p.pool])).toEqual(ALL_TOPICS.map(t => [t.id, t.misrules.length, t.pool.length]));
});
