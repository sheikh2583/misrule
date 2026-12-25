import { num, readNumber, sameAnswer } from '../answers';
import { int, rat } from '../rational';
import type { Rule, SubtractionProblem as P, Topic, Worked } from '../types';

type Style = 'correct' | 'smaller-from-larger' | 'no-payback' | 'stop-at-zero' | 'jump-over-zero' | 'zero-gives-digit' | 'zero-to-nine';

const PLACES = ['Ones', 'Tens', 'Hundreds', 'Thousands'];

/** Works a subtraction column by column, right to left, borrowing in the given style. */
function byColumns(p: P, style: Style): Worked | null {
  const printed = String(p.top).split('').map(Number).reverse();
  const bottom = printed.map((_, i) => Math.floor(p.bottom / 10 ** i) % 10);
  const bottomLength = String(p.bottom).length;
  const now = [...printed];
  const changed: (string | null)[] = printed.map(() => null);
  const result: number[] = [];
  const lines: string[] = [];
  let turn: number | undefined;
  const oops = () => { turn ??= lines.length; };

  for (let i = 0; i < printed.length; i++) {
    const t = now[i], b = bottom[i], place = PLACES[i];
    if (style === 'smaller-from-larger' && t < b) {
      oops();
      lines.push(`${place}: ${b} − ${t} = ${b - t}`);
      result.push(b - t);
      continue;
    }
    if (style === 'zero-gives-digit' && printed[i] === 0 && t === 0 && b > 0) {
      oops();
      lines.push(`${place}: 0 − ${b}, nothing there, so write ${b}`);
      result.push(b);
      continue;
    }
    if (t >= b) {
      if (i < bottomLength || t > 0) lines.push(i < bottomLength ? `${place}: ${t} − ${b} = ${t - b}` : `${place}: ${t}`);
      result.push(t - b);
      continue;
    }
    if (i === printed.length - 1) return null;
    let j = i + 1;
    let note = '';
    const zeroNext = now[j] === 0;
    if (style === 'no-payback') {
      oops();
      note = 'add ten';
    } else if (zeroNext && style === 'stop-at-zero') {
      oops();
      note = 'add ten, the 0 has nothing to give';
    } else if (zeroNext && style === 'zero-to-nine') {
      oops();
      now[j] = 9;
      changed[j] = '9';
      note = 'borrow, the 0 becomes 9';
    } else {
      while (j < now.length && now[j] === 0) {
        if (style === 'jump-over-zero') oops();
        else { now[j] = 9; changed[j] = '9'; }
        j++;
      }
      if (j >= now.length) return null;
      now[j] -= 1;
      changed[j] = String(now[j]);
      note = j === i + 1 ? 'borrow' : style === 'jump-over-zero' ? `borrow from the ${PLACES[j].toLowerCase()}, skip the 0` : `borrow through the 0`;
    }
    changed[i] = String(t + 10);
    lines.push(`${place}: ${note}, ${t + 10} − ${b} = ${t + 10 - b}`);
    result.push(t + 10 - b);
  }
  const total = result.reduce((s, d, i) => s + d * 10 ** i, 0);
  const digits = String(total).split('');
  return {
    answer: num(rat(total)),
    lines,
    turn,
    column: {
      top: [...printed].reverse().map(String),
      changed: [...changed].reverse(),
      bottom: printed.map((_, i) => (i < bottomLength ? String(bottom[i]) : '')).reverse(),
      result: printed.map((_, i) => digits[digits.length - 1 - i] ?? '').reverse(),
    },
  };
}

const always = () => true;
const rule = (id: Style, words: Omit<Rule<P>, 'id' | 'applies' | 'solve'>): Rule<P> => ({ id, ...words, applies: always, solve: p => byColumns(p, id) });

const correct = rule('correct', {
  name: 'Uses the correct method',
  says: 'If the top digit is too small, borrow one from the next column and pay for it there.',
  tempting: '',
  teach: 'Ready to move on.',
});

const misrules: Rule<P>[] = [
  rule('smaller-from-larger', {
    name: 'Takes the smaller digit from the larger one in every column',
    says: 'In each column, take the small digit away from the big digit.',
    tempting: 'If "you can\'t take a big number from a small one", swapping the digits looks like the way to make it work.',
    teach: 'Use place-value blocks for 52 − 18. Ask which number is being taken from which, and keep the top number as the only thing that can be broken up.',
  }),
  rule('no-payback', {
    name: 'Borrows ten but never takes it from the next column',
    says: 'If the top digit is too small, add ten to it. Nothing else has to change.',
    tempting: 'The ten gets written next to the digit, so the step feels finished. The other half happens in a different column.',
    teach: 'Trade one ten-stick for ten ones by hand, and record both changes each time. Ask where the ten came from.',
  }),
  rule('stop-at-zero', {
    name: 'Borrows normally, but takes nothing when the next digit is 0',
    says: 'If the next digit is 0, it has nothing to give, so leave it.',
    tempting: 'Zero really does look empty. The rule works in every question without a zero, so it goes unnoticed.',
    teach: 'Work only with questions that have a zero in the top number. Show 403 as 40 tens and 3 ones, so one ten can be taken from the 40.',
  }),
  rule('jump-over-zero', {
    name: 'Skips the 0 and borrows from the column after it',
    says: 'If the next digit is 0, leave it as 0 and borrow from the one after it.',
    tempting: 'They know a zero cannot lend and look further left, which is right. They miss that the zero turns into nine on the way.',
    teach: 'Trade a hundred for ten tens first, then a ten for ten ones, and write both trades. Compare with going straight from hundreds to ones.',
  }),
  rule('zero-gives-digit', {
    name: 'Writes the bottom digit when the top digit is 0',
    says: 'Nothing take away 7 is just 7.',
    tempting: '7 − 0 = 7 is true, and it is easy to believe it works both ways round.',
    teach: 'Compare 7 − 0 with 0 − 7 using counters or money. Then return to 340 − 125 and ask what the ones column needs.',
  }),
  rule('zero-to-nine', {
    name: 'Turns the 0 into 9 but does not carry on to the next column',
    says: 'When I borrow from a 0, it turns into 9. Nothing else has to change.',
    tempting: 'The 9 is correct and well remembered. The reason for it, a borrow from further left, has been forgotten.',
    teach: 'Ask where the nine came from. Trade a hundred for ten tens with blocks, use one of the tens, and count the nine that are left.',
  }),
];

const t = (top: number, bottom: number): P => ({ topic: 'subtraction', top, bottom });
const written: P[] = [
  [52, 18], [63, 27], [71, 34], [85, 39], [94, 56], [46, 23], [40, 17], [60, 32], [80, 46], [50, 21],
  [345, 128], [562, 235], [431, 214], [624, 253], [718, 345], [835, 472], [523, 167], [742, 385], [651, 278],
  [340, 125], [560, 234], [407, 123], [608, 235], [709, 354], [806, 432], [305, 142], [503, 240],
  [403, 128], [502, 236], [604, 317], [705, 248], [802, 455], [904, 368], [306, 129], [601, 384], [507, 169], [703, 516],
  [400, 126], [500, 243], [700, 358], [600, 174], [800, 437], [902, 113], [405, 218], [608, 309],
].map(([a, b]) => t(a, b));

export const subtraction: Topic<P> = {
  id: 'subtraction',
  title: 'Column subtraction',
  ask: 'Work out this subtraction in columns.',
  correct,
  misrules,
  pool: written.filter(p => misrules.every(r => r.solve(p))),
  breakers: [t(100, 99), t(100, 1), t(200, 1), t(20, 19)],
  family(p) {
    const s = String(p.top);
    if (s.length === 2) return 'two digits';
    if (s.endsWith('00')) return 'two zeros';
    if (s[1] === '0') return p.top % 10 < p.bottom % 10 ? 'borrow through a zero' : 'zero in the tens';
    return s[2] === '0' ? 'zero in the ones' : 'no zeros';
  },
  text: p => `${p.top} − ${p.bottom}`,
  parse: (s, p) => readNumber(s, p, () => [correct, ...misrules]),
  sameAnswer,
  answerText: a => (a.kind === 'num' ? a.shown : ''),
  clash(p, theirs, right) {
    if (theirs.kind !== 'num' || right.kind !== 'num' || sameAnswer(theirs, right)) return { score: 0, claim: '', because: '' };
    if (theirs.value.d !== 1) return { score: 0, claim: '', because: '' };
    const got = theirs.value.n, want = right.value.n;
    if (got > p.top) return { score: 60 + (40 * (got - p.top)) / p.top, claim: `You started with ${p.top}, took ${p.bottom} away, and now you have ${got}. That is more than you started with.`, because: 'Taking something away can never leave you with more.' };
    if (got === p.top) return { score: 55, claim: `You took ${p.bottom} away and still have ${got}.`, because: 'Taking something away has to leave you with less.' };
    const lost = p.top - got;
    const score = (50 * Math.abs(got - want)) / p.top - p.bottom / p.top;
    return { score, claim: `You took away ${p.bottom}, but going from ${p.top} to ${int(got)} means ${lost} has gone.`, because: `Add back what you took: ${int(got)} + ${p.bottom} = ${int(got + p.bottom)}, not ${p.top}.` };
  },
  spread: 20,
  maxQuestions: 8,
  worksheetSize: 10,
};
