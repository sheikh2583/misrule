import { num, readNumber, sameAnswer } from '../answers';
import { int, rat } from '../rational';
import type { NegativeProblem as P, Rule, Topic, Worked } from '../types';

const br = (n: number) => (n < 0 ? `(${int(n)})` : String(n));
const text = (p: P) => `${int(p.a)} ${p.op === '+' ? '+' : '−'} ${br(p.b)}`;
const calc = (a: number, op: '+' | '-', b: number) => (op === '+' ? a + b : a - b);
/** How far the answer moves along the number line, down being negative. */
const step = (p: P) => (p.op === '+' ? p.b : -p.b);
const done = (n: number, lines: string[], turn?: number): Worked => ({ answer: num(rat(n)), lines, turn });

const correct: Rule<P> = {
  id: 'correct',
  name: 'Uses the correct method',
  says: 'Start at the first number and decide whether to move up or down the number line.',
  tempting: '',
  teach: 'Ready to move on.',
  applies: () => true,
  solve(p) {
    const s = step(p), n = p.a + s;
    const first = p.b < 0 ? [p.op === '+' ? `Adding ${int(p.b)} is the same as taking away ${-p.b}` : `Taking away ${int(p.b)} is the same as adding ${-p.b}`] : [];
    return done(n, [...first, `Start at ${int(p.a)} and move ${s < 0 ? 'down' : 'up'} ${Math.abs(s)}`, `${text(p)} = ${int(n)}`]);
  },
};

const misrules: Rule<P>[] = [
  {
    id: 'swap-round',
    name: 'Turns the subtraction round so it can be done',
    says: "You can't take a big number from a small one, so swap them round.",
    tempting: 'Before negative numbers, every subtraction had the bigger number first. Swapping them looks like tidying up.',
    teach: 'Use a thermometer: 3 degrees, then a drop of 8. Compare it with 8 degrees and a drop of 3, and ask if they end in the same place.',
    applies: p => p.op === '-' && p.a >= 0 && p.b > p.a,
    solve: p => done(p.b - p.a, [`${p.b} is bigger, so it goes first`, `${p.b} − ${p.a} = ${p.b - p.a}`], 0),
  },
  {
    id: 'two-minuses-plus',
    name: 'Turns any two minus signs into a plus',
    says: 'Two minus signs always make a plus.',
    tempting: 'The slogan is true when a negative number is taken away or two negatives are multiplied. It gets used whenever two minus signs are in sight.',
    teach: 'Drop the slogan for now. Sort questions into "moving down" and "moving up" on a number line before working any of them out.',
    applies: p => p.a < 0 && ((p.op === '-' && p.b > 0) || (p.op === '+' && p.b < 0)),
    solve: p => { const n = -p.a + Math.abs(p.b); return done(n, ['Two minuses make a plus', `${-p.a} + ${Math.abs(p.b)} = ${n}`], 0); },
  },
  {
    id: 'drop-second-sign',
    name: 'Ignores the minus sign on the second number',
    says: 'The sign in the brackets is just part of how it is written.',
    tempting: 'Two signs in a row look like a printing quirk, and the first one already tells you what to do.',
    teach: 'Continue a pattern: 5 − 2, 5 − 1, 5 − 0, 5 − (−1). Ask what each answer does as the number taken away shrinks.',
    applies: p => p.b < 0,
    solve: p => { const n = calc(p.a, p.op, -p.b); return done(n, [`Leave out the sign in the brackets: ${int(p.a)} ${p.op === '+' ? '+' : '−'} ${-p.b}`, `= ${int(n)}`], 0); },
  },
  {
    id: 'minus-outside',
    name: 'Works out the rest first, then puts the first minus back',
    says: 'Do the sum without the minus, then put the minus on the answer.',
    tempting: 'It reads −7 + 3 as −(7 + 3). The minus feels like a label on the whole sum and not part of the 7.',
    teach: 'Circle each number together with its own sign before starting. Stand on −7 on a floor number line and take 3 steps up.',
    applies: p => p.a < 0,
    solve: p => { const inner = calc(-p.a, p.op, p.b); return done(-inner || 0, [`Without the minus: ${text({ ...p, a: -p.a })} = ${int(inner)}`, `Put the minus back: ${int(-inner || 0)}`], 0); },
  },
  {
    id: 'drop-all-signs',
    name: 'Ignores the minus signs and takes the small number from the big one',
    says: 'Forget the minus signs. Add, or take the small number from the big one.',
    tempting: 'Size is the part of a number that is easy to see, and counting has only ever used size.',
    teach: 'Go back to what −3 means before any calculating: order a set of positive and negative numbers, then place them on a line.',
    breakWith: { topic: 'negatives', a: -2, op: '-', b: 3 },
    applies: p => p.a < 0 || p.b < 0 || (p.op === '-' && p.b > p.a),
    solve: p => {
      const x = Math.abs(p.a), y = Math.abs(p.b);
      const n = p.op === '+' ? x + y : Math.abs(x - y);
      return done(n, [`Just the numbers: ${x} and ${y}`, p.op === '+' ? `${x} + ${y} = ${n}` : `${Math.max(x, y)} − ${Math.min(x, y)} = ${n}`], 0);
    },
  },
];

const q = (a: number, op: '+' | '-', b: number): P => ({ topic: 'negatives', a, op, b });

const pool: P[] = [
  q(3, '-', 8), q(2, '-', 6), q(4, '-', 9), q(1, '-', 7), q(5, '-', 7), q(6, '-', 10), q(2, '-', 9),
  q(-7, '+', 3), q(-2, '+', 6), q(-8, '+', 5), q(-3, '+', 9), q(-6, '+', 2), q(-9, '+', 4), q(-4, '+', 7), q(-5, '+', 1),
  q(-3, '-', 5), q(-2, '-', 6), q(-7, '-', 3), q(-4, '-', 1), q(-6, '-', 4), q(-1, '-', 8), q(-5, '-', 9), q(-8, '-', 2),
  q(5, '+', -3), q(2, '+', -7), q(8, '+', -2), q(4, '+', -9), q(6, '+', -1), q(3, '+', -5),
  q(5, '-', -3), q(2, '-', -6), q(7, '-', -1), q(4, '-', -8), q(1, '-', -5), q(9, '-', -2),
  q(-4, '+', -2), q(-3, '+', -6), q(-7, '+', -1), q(-5, '+', -8), q(-2, '+', -9),
  q(-4, '-', -6), q(-7, '-', -2), q(-3, '-', -8), q(-9, '-', -5), q(-1, '-', -4),
];

export const negatives: Topic<P> = {
  id: 'negatives',
  title: 'Negative numbers',
  ask: 'Work this out.',
  correct,
  misrules,
  pool,
  breakers: [q(0, '-', 5), q(-2, '+', 2), q(-2, '-', 3), q(5, '+', -5), q(-4, '+', 4)],
  family: p => `${p.a < 0 ? '−' : '+'}${p.op}${p.b < 0 ? '−' : '+'}`,
  text,
  parse: (s, p) => readNumber(s, p, () => [correct, ...misrules]),
  sameAnswer,
  answerText: a => (a.kind === 'num' ? a.shown : ''),
  clash(p, theirs, right) {
    if (theirs.kind !== 'num' || right.kind !== 'num' || sameAnswer(theirs, right)) return { score: 0, claim: '', because: '' };
    if (theirs.value.d !== 1) return { score: 0, claim: '', because: '' };
    const got = theirs.value.n, s = step(p);
    const wrongWay = Math.sign(got - p.a) !== Math.sign(s);
    if (!wrongWay) return { score: 0, claim: '', because: '' };
    const start = int(p.a), size = Math.abs(s), end = int(got);
    const score = 50 + (p.b > 0 ? 10 : p.op === '+' ? 5 : 0) + (p.a === 0 ? 4 : 0) + (Math.abs(p.b) === Math.abs(p.a) ? 3 : 0) - (Math.abs(p.a) + size) / 4;
    const where = got === p.a ? 'exactly where it started' : got > p.a ? 'warmer than it started' : 'colder than it started';
    if (p.b > 0) return { score, claim: `It is ${start} degrees and the temperature ${s < 0 ? 'drops' : 'rises'} by ${size}. Your answer says it is now ${end}, ${where}.`, because: s < 0 ? 'Going down can never take you higher.' : 'Going up can never take you lower.' };
    const money = got === p.a ? 'exactly what you had' : got > p.a ? 'more than you had' : 'less than you had';
    return s < 0
      ? { score, claim: `Think of −${size} as owing ${size}. You have ${start}, someone hands you a debt of ${size}, and your answer says you now have ${end}, ${money}.`, because: 'Being given a debt can never make you better off.' }
      : { score, claim: `Think of −${size} as owing ${size}. You have ${start}, a debt of ${size} is taken away from you, and your answer says you now have ${end}, ${money}.`, because: 'Losing a debt can never make you worse off.' };
  },
  spread: 20,
  maxQuestions: 8,
  worksheetSize: 10,
};
