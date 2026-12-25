import type { Rat } from './rational';

export type TopicId = 'fractions' | 'subtraction' | 'negatives' | 'decimals' | 'equations';
export type RuleId = string;

export interface Frac { n: number; d: number }
export interface FractionProblem { topic: 'fractions'; a: Frac; b: Frac }
export interface SubtractionProblem { topic: 'subtraction'; top: number; bottom: number }
export interface NegativeProblem { topic: 'negatives'; a: number; op: '+' | '-'; b: number }
export interface DecimalProblem { topic: 'decimals'; left: string; right: string }
export interface EquationProblem { topic: 'equations'; a: number; b: number; c: number }
export type Problem = FractionProblem | SubtractionProblem | NegativeProblem | DecimalProblem | EquationProblem;

export type Pick = 'left' | 'right' | 'same';
export type Answer =
  /** `shown` keeps the form the student wrote, so 2/4 is not silently turned into 1/2. */
  | { kind: 'num'; value: Rat; shown: string }
  | { kind: 'pick'; pick: Pick };

/** A column subtraction as it would look on paper. Digits run left to right. */
export interface ColumnWork { top: string[]; changed: (string | null)[]; bottom: string[]; result: string[] }

export interface Worked {
  answer: Answer;
  /** What the student would write, one line at a time. `n/d` is drawn as a stacked fraction. */
  lines: string[];
  /** Index of the line where a misrule leaves the correct method. */
  turn?: number;
  column?: ColumnWork;
}

export interface Rule<P extends Problem = Problem> {
  id: RuleId;
  /** Third person, for teachers and evidence. */
  name: string;
  /** The rule as the student might say it. */
  says: string;
  /** Why a sensible person ends up believing it. */
  tempting: string;
  /** What to teach a group that holds it. */
  teach: string;
  /** False when the rule has nothing to say about this problem; the correct method is used instead. */
  applies: (p: P) => boolean;
  /** Null when the rule cannot be carried through. */
  solve: (p: P) => Worked | null;
  /** The question to test this rule with, when the most dramatic one would not suit its wording. */
  breakWith?: P;
}

export interface Clash {
  /** Higher is more plainly impossible. Zero or less means the case is no use. */
  score: number;
  claim: string;
  because: string;
}

export interface Topic<P extends Problem = Problem> {
  id: TopicId;
  title: string;
  /** Short instruction above a question. */
  ask: string;
  correct: Rule<P>;
  misrules: Rule<P>[];
  pool: P[];
  /** The kind of question this is, so a worksheet can mix kinds. */
  family: (p: P) => string;
  /** Extra questions kept back for checking again after the lesson. */
  spares?: P[];
  /** Extra simple problems that are good for showing a contradiction. */
  breakers: P[];
  text: (p: P) => string;
  parse: (text: string, p: P) => Answer | null;
  sameAnswer: (a: Answer, b: Answer) => boolean;
  answerText: (a: Answer, p: P) => string;
  clash: (p: P, theirs: Answer, right: Answer) => Clash;
  /** How many different answers a student could plausibly write. Used to spread the chance of a slip. */
  spread: number;
  maxQuestions: number;
  worksheetSize: number;
}
