import { num, readNumber, sameAnswer } from '../answers';
import { abs, add, cmp, int, mul, rat, show, sub, toNumber, type Rat } from '../rational';
import type { EquationProblem as P, Rule, Topic, Worked } from '../types';

const signed = (b: number) => (b < 0 ? `− ${-b}` : `+ ${b}`);
const xs = (n: number) => (n === 1 ? 'x' : n === -1 ? '−x' : `${int(n)}x`);
const text = (p: P) => `${p.a}x ${signed(p.b)} = ${p.c}`;
const minus = (c: number, b: number) => (b < 0 ? `${c} + ${-b}` : `${c} − ${b}`);
const done = (x: Rat, lines: string[], turn?: number): Worked => ({ answer: num(x), lines: [...lines, `x = ${show(x)}`], turn });

const correct: Rule<P> = {
  id: 'correct',
  name: 'Uses the correct method',
  says: 'Undo the adding first, then undo the multiplying, doing the same to both sides.',
  tempting: '',
  teach: 'Ready to move on.',
  applies: () => true,
  solve: ({ a, b, c }) => done(rat(c - b, a), [`${a}x = ${minus(c, b)}`, `${a}x = ${int(c - b)}`, `x = ${int(c - b)} ÷ ${a}`]),
};

const misrules: Rule<P>[] = [
  {
    id: 'same-sign-move',
    name: 'Moves the number across without changing its sign',
    says: 'Move the number to the other side just as it is.',
    tempting: '"Move it to the other side" is how the step is often said out loud. The change of sign is easy to lose.',
    teach: 'Stop saying "move it across". Use a balance and say what is done to both sides, writing it under each side every time.',
    applies: () => true,
    solve: ({ a, b, c }) => done(rat(c + b, a), [`${a}x = ${c} ${signed(b)}`, `${a}x = ${int(c + b)}`], 0),
  },
  {
    id: 'subtract-the-times',
    name: 'Subtracts the number in front of x instead of dividing by it',
    says: 'Take off the plain number, then take off the number in front of x.',
    tempting: '3x does not show a times sign. If the last step was undone by subtracting, this one looks the same.',
    teach: 'Write 3x as x + x + x, then as 3 × x, before solving. Ask what one x is worth when three of them make 15.',
    applies: () => true,
    solve: ({ a, b, c }) => done(rat(c - b - a), [`${a}x = ${int(c - b)}`, `x = ${int(c - b)} − ${a}`], 1),
  },
  {
    id: 'join-unlike',
    name: 'Joins the x term and the number together',
    says: 'Join the x term and the number, so 3x + 4 is 7x.',
    tempting: 'An answer with a plus sign in it does not look finished, so the sum gets completed.',
    teach: 'Put numbers in for x: is 3x + 4 the same as 7x when x is 2? Then sort terms into "some x" and "just a number".',
    applies: () => true,
    solve: ({ a, b, c }) => (a + b === 0 ? null : done(rat(c, a + b), [`${a}x ${signed(b)} = ${xs(a + b)}`, `${xs(a + b)} = ${c}`], 0)),
  },
  {
    id: 'divide-one-side-part',
    name: 'Divides only part of the equation',
    says: 'Divide the x term and the other side. The plain number stays as it is.',
    tempting: 'Dividing first is allowed, but then everything has to be divided. Here the plain number is left out.',
    teach: 'Compare the two orders side by side. When dividing first, share out every term and check by putting the answer back in.',
    applies: () => true,
    solve: ({ a, b, c }) => done(sub(rat(c, a), rat(b)), [`x ${signed(b)} = ${c} ÷ ${a}`, `x ${signed(b)} = ${show(rat(c, a))}`], 0),
  },
  {
    id: 'divide-wrong-way',
    name: 'Divides the bigger number by the smaller one, whichever way round they are',
    says: 'You always divide the big number by the small number.',
    tempting: 'In most practice questions the answer is a whole number, so the big number really is divided by the small one.',
    teach: 'Mix in questions such as 8x = 4 from the start. Ask if x should be more or less than 1 before dividing.',
    applies: ({ a, b, c }) => c !== b && Math.abs(c - b) < a,
    solve: ({ a, b, c }) => done(rat(a, c - b), [`${a}x = ${int(c - b)}`, `x = ${a} ÷ ${int(c - b)}`], 1),
  },
];

const e = (a: number, b: number, c: number): P => ({ topic: 'equations', a, b, c });

const pool: P[] = [
  [2, 3, 11], [2, 5, 13], [3, 4, 19], [3, 2, 14], [2, 1, 15], [4, 3, 23], [5, 2, 17], [3, 5, 26], [4, 1, 13], [5, 4, 29],
  [2, 7, 19], [6, 5, 23], [3, 8, 20], [4, 6, 30], [5, 3, 38], [7, 2, 30],
  [2, -3, 7], [3, -4, 11], [4, -5, 15], [5, -2, 18], [2, -5, 9], [3, -1, 20], [6, -5, 13], [4, -3, 21],
  [8, 1, 5], [4, 3, 5], [6, 1, 3], [9, 2, 5], [6, 5, 7], [8, 3, 5], [10, 1, 6], [6, 2, 5], [8, 5, 11], [4, 5, 7], [9, 4, 10], [10, 3, 7], [8, -1, 1], [6, -1, 2],
  [2, 9, 3], [3, 10, 4], [4, 9, 1],
].map(([a, b, c]) => e(a, b, c));

export const lhs = (p: P, x: Rat) => add(mul(rat(p.a), x), rat(p.b));

/** The left side with a value of x put in, worked out: "4 × 2 + 3 = 11". */
export const putBack = (p: P, x: Rat) => `${p.a} × ${x.n < 0 ? `(${show(x)})` : show(x)} ${signed(p.b)} = ${show(lhs(p, x))}`;

export const equations: Topic<P> = {
  id: 'equations',
  title: 'Solving equations',
  ask: 'Find x.',
  correct,
  misrules,
  pool,
  breakers: [e(2, 4, 10), e(2, 1, 9), e(4, 1, 3), e(5, 5, 10), e(2, 6, 10)],
  family: ({ a, b, c }) => (c < b ? 'negative answer' : (c - b) % a ? 'fraction answer' : b < 0 ? 'take away a number' : 'add a number'),
  text,
  parse: (s, p) => readNumber(s.replace(/^\s*x\s*=\s*/i, ''), p, () => [correct, ...misrules]),
  sameAnswer,
  answerText: a => (a.kind === 'num' ? `x = ${a.shown}` : ''),
  clash(p, theirs, right) {
    if (theirs.kind !== 'num' || sameAnswer(theirs, right)) return { score: 0, claim: '', because: '' };
    const x = theirs.value, got = lhs(p, x), c = rat(p.c);
    const off = toNumber(abs(sub(got, c))) / p.c;
    const score = 20 * Math.min(off, 1) + (x.d === 1 ? 30 : 0) + (x.n > 0 ? 20 : 0) + (p.b > 0 ? 5 : 0) - (p.a + Math.abs(p.b) + p.c);
    const more = cmp(got, c) > 0;
    return {
      score,
      claim: `Put ${show(x)} back in: ${putBack(p, x)}. The equation says it should be ${p.c}.`,
      because: `The left side comes to ${more ? 'more' : 'less'} than the right side, so the two sides do not balance and x cannot be ${show(x)}.`,
    };
  },
  spread: 20,
  maxQuestions: 8,
  worksheetSize: 10,
};
