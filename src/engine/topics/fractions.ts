import { num, readNumber, sameAnswer } from '../answers';
import { cmp, eq, gcd, lcm, rat, show } from '../rational';
import type { Frac, FractionProblem as P, Rule, Topic } from '../types';

const f = (x: Frac) => `${x.n}/${x.d}`;
const val = (x: Frac) => rat(x.n, x.d);
const always = () => true;
const differ = (p: P) => p.a.d !== p.b.d;
const simplified = (n: number, d: number) => (gcd(n, d) > 1 ? [`${n}/${d} = ${show(rat(n, d))}`] : []);

const correct: Rule<P> = {
  id: 'correct',
  name: 'Uses the correct method',
  says: 'Cut both fractions into pieces of the same size, then count the pieces.',
  tempting: '',
  teach: 'Ready to move on.',
  applies: always,
  solve({ a, b }) {
    if (a.d === b.d) {
      const n = a.n + b.n;
      return { answer: num(rat(n, a.d), `${n}/${a.d}`), lines: [`The pieces are already the same size`, `${f(a)} + ${f(b)} = ${n}/${a.d}`, ...simplified(n, a.d)] };
    }
    const d = lcm(a.d, b.d);
    const an = (a.n * d) / a.d, bn = (b.n * d) / b.d;
    const same = [a.d !== d ? `${f(a)} = ${an}/${d}` : '', b.d !== d ? `${f(b)} = ${bn}/${d}` : ''].filter(Boolean).join(' and ');
    return { answer: num(rat(an + bn, d), `${an + bn}/${d}`), lines: [same, `${an}/${d} + ${bn}/${d} = ${an + bn}/${d}`, ...simplified(an + bn, d)] };
  },
};

const misrules: Rule<P>[] = [
  {
    id: 'add-across',
    name: 'Adds the tops and adds the bottoms',
    says: 'Add the tops, then add the bottoms.',
    tempting: 'It treats a fraction as two separate whole numbers, and adding whole numbers has always worked before.',
    teach: 'Show that a fraction is one number. Mark 1/2 on a number line, add another 1/2, and ask why the answer cannot be 2/4. Then compare piece sizes before any adding.',
    applies: always,
    solve({ a, b }) {
      const n = a.n + b.n, d = a.d + b.d;
      return { answer: num(rat(n, d), `${n}/${d}`), turn: 1, lines: [`Tops: ${a.n} + ${b.n} = ${n}`, `Bottoms: ${a.d} + ${b.d} = ${d}`, `Answer ${n}/${d}`] };
    },
  },
  {
    id: 'bigger-bottom',
    name: 'Adds the tops and keeps the bigger bottom',
    says: 'Add the tops and use whichever bottom is bigger.',
    tempting: 'They remember that the answer needs one bottom number, but not that the pieces must be recut to match it.',
    teach: 'Fold or draw both fractions with the same number of pieces. Ask what happens to the count of pieces when each piece is cut in half.',
    applies: differ,
    solve({ a, b }) {
      const n = a.n + b.n, d = Math.max(a.d, b.d);
      return { answer: num(rat(n, d), `${n}/${d}`), turn: 1, lines: [`Tops: ${a.n} + ${b.n} = ${n}`, `${d} is the bigger bottom, so keep it`, `Answer ${n}/${d}`] };
    },
  },
  {
    id: 'tops-unchanged',
    name: 'Multiplies the bottoms but leaves the tops alone',
    says: 'Multiply the bottoms to make them match, then add the tops as they are.',
    tempting: 'Half of the real method is there. The bottoms are made the same, but the tops are never adjusted to go with them.',
    teach: 'Practise equivalent fractions on their own first. Ask whether 1/2 and 1/6 are the same amount, since that is the swap this rule makes.',
    applies: differ,
    solve({ a, b }) {
      const n = a.n + b.n, d = a.d * b.d;
      return { answer: num(rat(n, d), `${n}/${d}`), turn: 1, lines: [`Same bottom: ${a.d} × ${b.d} = ${d}`, `${a.n}/${d} + ${b.n}/${d}`, `Answer ${n}/${d}`] };
    },
  },
  {
    id: 'multiply-across',
    name: 'Multiplies across, as if the sign were ×',
    says: 'Multiply the tops and multiply the bottoms.',
    tempting: 'It is the right method for a different question. Fraction multiplication is quick to remember and gets used everywhere.',
    teach: 'Put an adding question and a multiplying question side by side and ask for an estimate of each before any working.',
    applies: always,
    solve({ a, b }) {
      const n = a.n * b.n, d = a.d * b.d;
      return { answer: num(rat(n, d), `${n}/${d}`), turn: 0, lines: [`Tops: ${a.n} × ${b.n} = ${n}`, `Bottoms: ${a.d} × ${b.d} = ${d}`, `Answer ${n}/${d}`] };
    },
  },
  {
    id: 'add-to-scale',
    name: 'Changes the bottom by adding the same number to the top',
    says: 'Whatever I add to the bottom, I add to the top as well.',
    tempting: '"Do the same to the top and bottom" is good advice for multiplying. Here it has been carried over to adding.',
    teach: 'Compare 1/2 with 5/6 on a strip. Then build a chain of equal fractions by cutting pieces, so that the link is seen as multiplying.',
    applies: differ,
    solve({ a, b }) {
      const d = lcm(a.d, b.d);
      const an = a.n + d - a.d, bn = b.n + d - b.d;
      const part = (x: Frac, n: number) => (x.d === d ? '' : `${f(x)}: add ${d - x.d} to both, ${n}/${d}`);
      const lines = [part(a, an), part(b, bn)].filter(Boolean);
      return { answer: num(rat(an + bn, d), `${an + bn}/${d}`), turn: 0, lines: [...lines, `${an}/${d} + ${bn}/${d} = ${an + bn}/${d}`] };
    },
  },
];

const half = rat(1, 2);
const complexity = ({ a, b }: P) => a.d + b.d + a.n + b.n;

function buildPool(): P[] {
  const out: P[] = [];
  const bottoms = [2, 3, 4, 5, 6, 8, 10];
  for (const ad of bottoms) for (const bd of bottoms) for (let an = 1; an < ad; an++) for (let bn = 1; bn < bd; bn++) {
    if (gcd(an, ad) > 1 || gcd(bn, bd) > 1 || an > 3 || bn > 3 || lcm(ad, bd) > 24) continue;
    // Keep one of each pair, and only a few with matching bottoms.
    if (ad > bd || (ad === bd && (an > bn || ad < 5))) continue;
    // Alternate the order so the bigger bottom is not always second.
    const a = { n: an, d: ad }, b = { n: bn, d: bd };
    out.push((an + bn + ad) % 2 ? { topic: 'fractions', a, b } : { topic: 'fractions', a: b, b: a });
  }
  return out.sort((x, y) => complexity(x) - complexity(y)).slice(0, 60);
}

const h = (an: number, ad: number, bn: number, bd: number): P => ({ topic: 'fractions', a: { n: an, d: ad }, b: { n: bn, d: bd } });

export const fractions: Topic<P> = {
  id: 'fractions',
  title: 'Adding fractions',
  ask: 'Add these fractions.',
  correct,
  misrules,
  pool: buildPool(),
  breakers: [h(1, 2, 1, 2), h(1, 2, 1, 4), h(1, 3, 1, 3)],
  family: ({ a, b }) => (a.d === b.d ? 'same bottoms' : a.d % b.d === 0 || b.d % a.d === 0 ? 'one bottom fits the other' : 'neither fits'),
  text: p => `${f(p.a)} + ${f(p.b)}`,
  parse: (t, p) => readNumber(t, p, () => [correct, ...misrules]),
  sameAnswer,
  answerText: a => (a.kind === 'num' ? a.shown : ''),
  clash(p, theirs, right) {
    if (theirs.kind !== 'num' || sameAnswer(theirs, right)) return { score: 0, claim: '', because: '' };
    const a = val(p.a), b = val(p.b), got = theirs.value;
    const start = cmp(a, b) >= 0 ? p.a : p.b, other = start === p.a ? p.b : p.a;
    const base = 100 - 5 * complexity(p);
    if (eq(got, val(start))) return { score: base, claim: `${theirs.shown} is the same amount as ${f(start)}. You added ${f(other)} and gained nothing.`, because: 'Adding something more than zero has to leave you with more than you started with.' };
    if (cmp(got, val(start)) < 0) return { score: base, claim: `${theirs.shown} is less than ${f(start)}. You added ${f(other)} and ended up with less.`, because: 'Adding something more than zero has to leave you with more than you started with.' };
    if (cmp(a, half) <= 0 && cmp(b, half) <= 0 && cmp(got, rat(1)) > 0) return { score: base, claim: `${theirs.shown} is more than 1, but neither fraction is bigger than a half.`, because: 'Two amounts that are each a half or less can never add up to more than one whole.' };
    return { score: 0, claim: '', because: '' };
  },
  spread: 20,
  maxQuestions: 8,
  worksheetSize: 10,
};

