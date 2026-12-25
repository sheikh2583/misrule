import { inSameUnit, lhs, type Answer, type Problem } from '../engine';
import { toNumber } from '../engine/rational';
import { useNarrow } from './useNarrow';

const INK = '#1d3f9c', RED = '#c2182b', GREEN = '#14684e', FAINT = '#9db9cf', PALE = '#cfdcf7';
const WIDE = 560, NARROW = 380;

const T = ({ x, y, children, fill = '#22304f', anchor = 'start', size = 17 }: { x: number; y: number; children: React.ReactNode; fill?: string; anchor?: 'start' | 'middle' | 'end'; size?: number }) => (
  <text x={x} y={y} fill={fill} textAnchor={anchor} fontSize={size} fontFamily="Andika, sans-serif">{children}</text>
);

interface BarSpec { label: string; parts: { size: number; fill: string }[]; tone?: string }
/** Labelled bars on one shared scale. Labels sit above each bar, so they never collide on a phone. */
function Bars({ W, rows, max, ticks, title }: { W: number; rows: BarSpec[]; max: number; ticks: { at: number; label: string }[]; title: string }) {
  const h = 62, left = 6, scale = (W - 2 * left - 14) / max;
  const height = rows.length * h + 34;
  return (
    <svg className="picture" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={title}>
      {ticks.map(t => <g key={t.at}><line x1={left + t.at * scale} x2={left + t.at * scale} y1={22} y2={height - 24} stroke={FAINT} strokeWidth={1.5} strokeDasharray="4 4" /><T x={left + t.at * scale} y={height - 6} anchor={t.at === 0 ? 'start' : t.at === max ? 'end' : 'middle'} size={16}>{t.label}</T></g>)}
      {rows.map((r, i) => {
        let x = left;
        return (
          <g key={i} transform={`translate(0 ${i * h})`}>
            <rect x={left} y={0} width={r.label.length * 9.4} height={20} fill="#fff" />
            <T x={left} y={17} fill={r.tone}>{r.label}</T>
            {r.parts.map((p, j) => { const w = Math.max(p.size * scale, 2); const el = <rect key={j} x={x} y={25} width={w} height={26} fill={p.fill} stroke={r.tone ?? INK} strokeWidth={2} />; x += w; return el; })}
          </g>
        );
      })}
    </svg>
  );
}

function NumberLine({ W, start, move, theirs }: { W: number; start: number; move: number; theirs: number }) {
  const right = start + move;
  const lo = Math.min(start, right, theirs, 0) - 1, hi = Math.max(start, right, theirs, 0) + 1;
  const x = (n: number) => 20 + ((n - lo) / (hi - lo)) * (W - 40);
  const every = hi - lo > W / 40 ? 2 : 1;
  const n = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
  const arrow = (a: number, b: number, y: number, color: string) => {
    const s = Math.sign(b - a) || 1;
    return <g stroke={color} fill={color}><line x1={x(a)} x2={x(b) - 8 * s} y1={y} y2={y} strokeWidth={4} /><path d={`M${x(b)} ${y}l${-12 * s} -7v14z`} stroke="none" /></g>;
  };
  return (
    <svg className="picture" viewBox={`0 0 ${W} 178`} role="img" aria-label={`Number line. Start at ${start} and move ${Math.abs(move)} ${move < 0 ? 'down' : 'up'} to reach ${right}. The rule gives ${theirs}.`}>
      <T x={6} y={18} fill={INK}>{`${Math.abs(move)} ${move < 0 ? 'down' : 'up'} from ${n(start)} lands on ${n(right)}`}</T>
      {arrow(start, right, 38, INK)}
      <line x1={10} x2={W - 10} y1={78} y2={78} stroke="#22304f" strokeWidth={2} />
      {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(v => (
        <g key={v}><line x1={x(v)} x2={x(v)} y1={v === 0 ? 66 : 71} y2={v === 0 ? 90 : 85} stroke="#22304f" strokeWidth={v === 0 ? 3 : 1.5} />{(v % every === 0 || v === start || v === theirs || v === right) && <T x={x(v)} y={106} anchor="middle" size={16}>{n(v)}</T>}</g>
      ))}
      <circle cx={x(start)} cy={78} r={7} fill={INK} />
      {arrow(start, theirs, 132, RED)}
      <T x={6} y={166} fill={RED}>{theirs === start ? `The rule stays on ${n(theirs)}` : `The rule goes the other way, to ${n(theirs)}`}</T>
    </svg>
  );
}

function Balance({ left, right, leftLabel, rightLabel }: { left: number; right: number; leftLabel: string; rightLabel: string }) {
  const tilt = left === right ? 0 : left > right ? -9 : 9;
  const pan = (side: -1 | 1, label: string, color: string) => (
    <g transform={`translate(${280 + side * 170} 0)`}>
      <g style={{ transform: `translateY(${side * tilt * 2.95}px)` }} className="tip">
        <path d="M0 48L-62 112M0 48L62 112" stroke="#22304f" strokeWidth={2} />
        <path d="M-78 112h156q-14 26 -78 26t-78 -26z" fill={PALE} stroke={color} strokeWidth={2.5} />
        <T x={0} y={131} anchor="middle" size={20} fill={color}>{label}</T>
      </g>
    </g>
  );
  return (
    <svg className="picture" viewBox="25 20 510 180" role="img" aria-label={`Balance. Left side ${leftLabel}, right side ${rightLabel}. ${left === right ? 'They balance.' : `The ${left > right ? 'left' : 'right'} side is heavier.`}`}>
      <path d="M280 48V186M230 188h100" stroke="#22304f" strokeWidth={5} strokeLinecap="round" />
      <g className="tip" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '280px 48px' }}><line x1={110} x2={450} y1={48} y2={48} stroke="#22304f" strokeWidth={5} strokeLinecap="round" /></g>
      <circle cx={280} cy={48} r={8} fill={GREEN} />
      {pan(-1, leftLabel, left === right ? GREEN : RED)}
      {pan(1, rightLabel, INK)}
    </svg>
  );
}

/** Draws one problem with the answer the rule gives, on a scale where the contradiction can be seen. */
export function Picture({ problem: p, theirs, right }: { problem: Problem; theirs: Answer; right: Answer }) {
  const W = useNarrow() ? NARROW : WIDE;
  if (p.topic === 'fractions' && theirs.kind === 'num' && right.kind === 'num') {
    const a = p.a.n / p.a.d, b = p.b.n / p.b.d, got = toNumber(theirs.value);
    const max = Math.max(1, Math.ceil(Math.max(a + b, got) * 2) / 2);
    const ticks = [0, 0.5, 1, 1.5, 2].filter(t => t <= max).map(at => ({ at, label: ['0', '½', '1', '1½', '2'][at * 2] }));
    return <Bars W={W} max={max} ticks={ticks} title={`Bars for ${p.a.n}/${p.a.d}, ${p.b.n}/${p.b.d} and the rule's answer ${theirs.shown}`} rows={[
      { label: `${p.a.n}/${p.a.d} and ${p.b.n}/${p.b.d} put together`, parts: [{ size: a, fill: PALE }, { size: b, fill: '#8fa9e8' }] },
      { label: `The rule's answer, ${theirs.shown}`, parts: [{ size: got, fill: '#f7d3d7' }], tone: RED },
    ]} />;
  }
  if (p.topic === 'subtraction' && theirs.kind === 'num' && right.kind === 'num') {
    const got = theirs.value.n, max = Math.max(p.top, got);
    return <Bars W={W} max={max} ticks={[{ at: 0, label: '0' }, ...(max > p.top ? [{ at: p.top, label: String(p.top) }] : []), ...(max === p.top ? [{ at: max, label: String(max) }] : [])]} title={`Bars for ${p.top}, ${p.bottom} taken away, and the rule's answer ${got}`} rows={[
      { label: `You start with ${p.top}`, parts: [{ size: p.top, fill: PALE }] },
      { label: `You take away ${p.bottom}`, parts: [{ size: p.bottom, fill: '#8fa9e8' }] },
      { label: `The rule says ${got} is left`, parts: [{ size: got, fill: '#f7d3d7' }], tone: RED },
    ]} />;
  }
  if (p.topic === 'negatives' && theirs.kind === 'num') return <NumberLine W={W} start={p.a} move={p.op === '+' ? p.b : -p.b} theirs={theirs.value.n} />;
  if (p.topic === 'decimals' && theirs.kind === 'pick') {
    const u = inSameUnit(p);
    const top = Math.max(u.left, u.right), max = 10 ** Math.ceil(Math.log10(top + 1));
    const span = top / max < 0.25 ? max / 5 : max;
    const f = (n: number) => String(Number((n / 10 ** u.places).toFixed(u.places)));
    const tone = (k: 'left' | 'right') => (theirs.pick === k ? RED : undefined);
    return <Bars W={W} max={span} ticks={[{ at: 0, label: '0' }, { at: span / 2, label: f(span / 2) }, { at: span, label: f(span) }]} title={`Bars for ${p.left} and ${p.right}`} rows={[
      { label: `${p.left} is ${u.left} ${u.left === 1 ? u.unit.slice(0, -1) : u.unit}${theirs.pick === 'left' ? ', the one the rule picks' : ''}`, parts: [{ size: u.left, fill: theirs.pick === 'left' ? '#f7d3d7' : PALE }], tone: tone('left') },
      { label: `${p.right} is ${u.right} ${u.right === 1 ? u.unit.slice(0, -1) : u.unit}${theirs.pick === 'right' ? ', the one the rule picks' : ''}`, parts: [{ size: u.right, fill: theirs.pick === 'right' ? '#f7d3d7' : PALE }], tone: tone('right') },
    ]} />;
  }
  if (p.topic === 'equations' && theirs.kind === 'num') {
    const got = lhs(p, theirs.value);
    return <Balance left={toNumber(got)} right={p.c} leftLabel={got.d === 1 ? String(got.n).replace('-', '−') : `${got.n}/${got.d}`.replace('-', '−')} rightLabel={String(p.c)} />;
  }
  return null;
}
