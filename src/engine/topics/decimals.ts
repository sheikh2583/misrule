import { pick, sameAnswer } from '../answers';
import { cmp, parseRat, sub, toNumber } from '../rational';
import type { DecimalProblem as P, Pick, Rule, Topic, Worked } from '../types';

const whole = (s: string) => Number(s.split('.')[0]);
const tail = (s: string) => s.split('.')[1] ?? '';
const exact = (s: string) => parseRat(s)!.value;
const sideOf = (sign: number): Pick => (sign > 0 ? 'left' : sign < 0 ? 'right' : 'same');
const sayPick = (p: P, k: Pick) => (k === 'same' ? 'They are the same' : `${p[k]} is bigger`);
const done = (p: P, k: Pick, lines: string[], turn?: number): Worked => ({ answer: pick(k), lines: [...lines, sayPick(p, k)], turn });

const inUnits = (n: number, unit: string) => `${n} ${n === 1 ? unit.replace(/s$/, '') : unit}`;
const UNITS = ['ones', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths'];
/** Both numbers counted in the same small unit, for example 90 hundredths and 10 hundredths. */
export function inSameUnit(p: P) {
  const places = Math.max(tail(p.left).length, tail(p.right).length);
  const count = (s: string) => whole(s) * 10 ** places + Number(tail(s).padEnd(places, '0'));
  return { left: count(p.left), right: count(p.right), unit: UNITS[places], places };
}

/** The whole parts match, so the answer depends on the digits after the point. */
const needsDecimals = (p: P) => whole(p.left) === whole(p.right);

const correct: Rule<P> = {
  id: 'correct',
  name: 'Uses the correct method',
  says: 'Give both numbers the same number of decimal places, then compare.',
  tempting: '',
  teach: 'Ready to move on.',
  applies: () => true,
  solve(p) {
    const k = sideOf(cmp(exact(p.left), exact(p.right)));
    if (!needsDecimals(p)) return done(p, k, ['Compare the whole parts first', `${whole(p.left)} and ${whole(p.right)}`]);
    const u = inSameUnit(p);
    return done(p, k, [`${p.left} is ${inUnits(u.left, u.unit)}`, `${p.right} is ${inUnits(u.right, u.unit)}`]);
  },
};

const misrules: Rule<P>[] = [
  {
    id: 'whole-number',
    name: 'Reads the digits after the point as a whole number',
    says: '25 is more than 3, so 0.25 is more than 0.3.',
    tempting: 'It works every time both numbers have the same number of places, and prices always do.',
    teach: 'Read decimals aloud by place: "3 tenths" and "2 tenths and 5 hundredths". Compare them on a hundred square before comparing digits.',
    applies: needsDecimals,
    solve(p) {
      const l = Number(tail(p.left)), r = Number(tail(p.right));
      return done(p, sideOf(l - r), [`After the point: ${l} and ${r}`, l === r ? `${l} and ${r} are equal` : `${Math.max(l, r)} is more than ${Math.min(l, r)}`], 0);
    },
  },
  {
    id: 'longer-bigger',
    name: 'Picks the number with more digits',
    says: 'The longer number is the bigger number.',
    tempting: 'It is always true for whole numbers: 1000 beats 999.',
    teach: 'Give pairs where the longer number is tiny, such as 0.4 and 0.0003. Place them on a number line and ask what each extra digit adds.',
    applies: p => needsDecimals(p) && tail(p.left).length !== tail(p.right).length,
    solve(p) {
      const l = tail(p.left).length, r = tail(p.right).length;
      return done(p, sideOf(l - r), [`${p.left} has ${l} after the point, ${p.right} has ${r}`], 1);
    },
  },
  {
    id: 'shorter-bigger',
    name: 'Picks the number with fewer digits',
    says: 'Tenths are bigger than hundredths, so the shorter number is bigger.',
    tempting: 'One tenth really is bigger than one hundredth. The rule forgets to ask how many of them there are.',
    teach: 'Compare 3 tenths with 45 hundredths on a hundred square. Keep both facts in view: the size of the piece and the number of pieces.',
    applies: p => needsDecimals(p) && tail(p.left).length !== tail(p.right).length,
    solve(p) {
      const l = tail(p.left).length, r = tail(p.right).length;
      return done(p, sideOf(r - l), [`${l < r ? p.left : p.right} is in ${UNITS[Math.min(l, r)]}, ${l < r ? p.right : p.left} is in ${UNITS[Math.max(l, r)]}`, `${UNITS[Math.min(l, r)][0].toUpperCase()}${UNITS[Math.min(l, r)].slice(1)} are bigger pieces`], 2);
    },
  },
  {
    id: 'upside-down',
    name: 'Treats bigger digits as a smaller number',
    says: 'Decimals work backwards, like 1/3 being more than 1/4.',
    tempting: 'It mixes decimals up with unit fractions, where a bigger bottom number does mean a smaller fraction.',
    teach: 'Put 0.3, 0.4, 1/3 and 1/4 on one number line. Talk about why the fractions run one way and the decimals the other.',
    applies: needsDecimals,
    solve(p) {
      const l = Number(tail(p.left)), r = Number(tail(p.right));
      return done(p, sideOf(r - l), [`After the point: ${l} and ${r}`, l === r ? `${l} and ${r} are equal` : `${Math.min(l, r)} is less, so that number is bigger`], 1);
    },
  },
  {
    id: 'money',
    name: 'Looks at the first two places only',
    says: 'Only the first two places count, like money.',
    tempting: 'Prices stop at two places, so anything after that looks like a leftover.',
    teach: 'Zoom in on a number line between 0.63 and 0.64 and find what lives there. Use lengths or times, where thousandths matter.',
    applies: p => needsDecimals(p) && Math.max(tail(p.left).length, tail(p.right).length) > 2,
    solve(p) {
      const cut = (s: string) => `${whole(s)}.${tail(s).slice(0, 2)}`;
      const l = cut(p.left), r = cut(p.right);
      return done(p, sideOf(cmp(exact(l), exact(r))), [`Two places: ${l} and ${r}`], 0);
    },
  },
];

const d = (left: string, right: string): P => ({ topic: 'decimals', left, right });

const pool: P[] = [
  ['0.3', '0.4'], ['0.7', '0.2'], ['0.6', '0.9'], ['0.25', '0.3'], ['0.4', '0.18'], ['0.7', '0.35'], ['0.62', '0.8'],
  ['0.45', '0.2'], ['0.3', '0.51'], ['0.86', '0.5'], ['0.1', '0.27'], ['0.4', '0.03'], ['0.05', '0.2'], ['0.6', '0.06'],
  ['0.08', '0.8'], ['0.3', '0.07'], ['0.09', '0.5'], ['0.5', '0.50'], ['0.40', '0.4'], ['0.7', '0.70'], ['0.35', '0.47'],
  ['0.81', '0.26'], ['0.634', '0.63'], ['0.27', '0.278'], ['0.415', '0.41'], ['0.52', '0.527'], ['0.736', '0.732'], ['0.194', '0.198'],
  ['0.125', '0.3'], ['0.6', '0.415'], ['0.375', '0.42'], ['0.9', '0.732'], ['0.264', '0.1'], ['0.3', '0.592'], ['0.47', '0.613'],
  ['0.05', '0.004'], ['0.007', '0.03'], ['0.2', '0.006'], ['4.08', '4.7'], ['4.63', '4.8'], ['2.5', '2.37'], ['3.1', '2.99'],
].map(([l, r]) => d(l, r));

export const decimals: Topic<P> = {
  id: 'decimals',
  title: 'Comparing decimals',
  ask: 'Which number is bigger, or are they the same?',
  correct,
  misrules,
  pool,
  breakers: [d('0.9', '0.10'), d('0.01', '0.9'), d('0.1', '0.95'), d('0.1', '0.9'), d('0.019', '0.01')],
  spares: [d('0.86', '0.864'), d('0.305', '0.30'), d('0.923', '0.927'), d('0.14', '0.148'), d('0.561', '0.56'), d('0.782', '0.789')],
  family(p) {
    const l = tail(p.left), r = tail(p.right);
    if (!needsDecimals(p)) return 'whole parts differ';
    if (Number(l) * 10 ** r.length === Number(r) * 10 ** l.length) return 'equal';
    if (l.length === r.length) return 'same length';
    if (l[0] === '0' || r[0] === '0') return 'zero after the point';
    return Math.max(l.length, r.length) > 2 ? 'three places' : 'one and two places';
  },
  text: p => `${p.left} or ${p.right}`,
  /** Accepts a side, "same" or "=", or the bigger number copied out exactly as printed. */
  parse(s, p) {
    const t = s.trim().toLowerCase();
    if (t === 'left' || t === p.left) return pick('left');
    if (t === 'right' || t === p.right) return pick('right');
    return t === 'same' || t === '=' || t === 'equal' ? pick('same') : null;
  },
  sameAnswer,
  answerText: (a, p) => (a.kind === 'pick' ? sayPick(p, a.pick) : ''),
  clash(p, theirs, right) {
    if (theirs.kind !== 'pick' || sameAnswer(theirs, right)) return { score: 0, claim: '', because: '' };
    const u = inSameUnit(p);
    const l = exact(p.left), r = exact(p.right);
    const gap = Math.abs(toNumber(sub(l, r))) / Math.max(toNumber(l), toNumber(r));
    const score = 100 + 100 * gap - 12 * (tail(p.left).length + tail(p.right).length) - (theirs.pick === 'same' ? 20 : 0);
    const units = `${p.left} is ${inUnits(u.left, u.unit)} and ${p.right} is ${inUnits(u.right, u.unit)}.`;
    if (theirs.pick === 'same') return { score, claim: `${units} Your answer says they are the same.`, because: `The difference is ${inUnits(Math.abs(u.left - u.right), u.unit)}, so one of them must be bigger.` };
    const small = p[theirs.pick];
    return { score, claim: u.left === u.right ? `${units} Your answer says ${small} is bigger.` : `${units} Your answer picks ${small}, the smaller one.`, because: 'Once both are counted in pieces of the same size, more pieces always means a bigger number.' };
  },
  spread: 3,
  maxQuestions: 12,
  worksheetSize: 12,
};
