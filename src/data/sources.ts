import type { RuleId, TopicId } from '../engine';

/** Only sources that were opened and read are listed. `read` says how much of each. */
export interface Source { id: string; cite: string; url: string; read: 'full text' | 'relevant sections' | 'abstract only'; finding: string }

export const SOURCES: Source[] = [
  { id: 'bb77', cite: 'Brown & Burton (1977). Diagnostic Models for Procedural Bugs in Basic Mathematics Skills. BBN Report 3669.', url: 'https://files.eric.ed.gov/fulltext/ED159036.pdf', read: 'relevant sections', finding: 'The report behind BUGGY, which modelled wrong subtraction answers as faulty procedures. In 1,325 tests the commonest bug was turning a 0 into 9 without carrying on to the next column.' },
  { id: 'vl82', cite: 'VanLehn (1982). Empirical Studies of Procedural Flaws, Impasses, and Repairs in Procedural Skills. University of Pittsburgh.', url: 'https://files.eric.ed.gov/fulltext/ED245880.pdf', read: 'relevant sections', finding: 'Names all six subtraction rules used here. Of students who made errors, 39% to 40% had a rule that could be diagnosed and 37% to 52% did not. Rules were often unstable from one test to the next, and teachers given reports about them often did not use them.' },
  { id: 'ta84', cite: 'Tatsuoka, ed. (1984). Analysis of Errors in Fraction Addition and Subtraction Problems. University of Illinois.', url: 'https://files.eric.ed.gov/fulltext/ED257665.pdf', read: 'relevant sections', finding: '592 students and 48 observed wrong rules. Adding the matching parts was the most used. Many rules appeared only now and then.' },
  { id: 'kl81', cite: 'Klein, Birenbaum, Standiford & Tatsuoka (1981). Logical Error Analysis and Construction of Tests to Diagnose Student “Bugs”. University of Illinois.', url: 'https://files.eric.ed.gov/fulltext/ED212496.pdf', read: 'relevant sections', finding: 'Lists four of the fraction rules used here, including keeping the larger bottom. These were predicted by analysis, with no counts of how often students use them.' },
  { id: 'fh23', cite: "Færch & Hodgen (2023). Danish Students' Understanding of Fractions: A Replication Study. IRME 3.", url: 'https://discovery.ucl.ac.uk/10182009/1/irme-article-10.1163-26670127-bja10014.pdf', read: 'relevant sections', finding: '336 students aged 12 to 14. Adding the same amount to top and bottom was given by 11% on one equal-fractions question and 2% on others.' },
  { id: 'sa22', cite: 'Sanders (2022). Learner errors in algebraic equations: seeking sense in the chaos. PhD thesis, University of the Witwatersrand.', url: 'https://hdl.handle.net/10539/34802', read: 'relevant sections', finding: 'Describes the negative number errors used here, including −8 + 3 answered as −11, an error it credits to Herscovics and Linchevski (1994).' },
  { id: 'ke20', cite: 'Khalid & Embong (2020). Sources and Possible Causes of Errors and Misconceptions in Operations of Integers. IEJME 15(2).', url: 'https://files.eric.ed.gov/fulltext/EJ1235423.pdf', read: 'full text', finding: '16 pupils chosen because they made errors. 11 answered −2 − 6 with 8, most explaining that two negatives make a positive.' },
  { id: 'tt81', cite: 'Tatsuoka & Tatsuoka (1981). Spotting Incorrect Rules in Signed-Number Arithmetic by the Individual Consistency Index. University of Illinois.', url: 'https://files.eric.ed.gov/fulltext/ED210321.pdf', read: 'relevant sections', finding: 'Includes the rule that reads 5 − (−3) as 5 − 3.' },
  { id: 'ss03', cite: 'Steinle & Stacey (2003). Exploring the right, probing questions to uncover decimal misconceptions. MERGA 26.', url: 'https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2003%20Annual%20Conference%20Proceedings/RP_SteinleStacey2003%20.pdf', read: 'full text', finding: 'Names all five ways of comparing decimals used here: whole number, string length, denominator focussed, reciprocal and money thinking.' },
  { id: 'ss04', cite: "Steinle & Stacey (2004). A Longitudinal Study of Students' Understanding of Decimal Notation. MERGA 27.", url: 'https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2004%20Annual%20Conference%20Proceedings/RP652004%20Steinle%20Stacey.pdf', read: 'full text', finding: 'Over 3,000 Melbourne students. At some point in the study, 62% of the 333 followed through Grades 4 to 6 and 12% of the 682 followed through Grades 7 to 10 showed whole number thinking.' },
  { id: 're88', cite: 'Resnick and others (1988). Conceptual Bases of Arithmetic Errors: The Case of Decimal Fractions. University of Pittsburgh.', url: 'https://files.eric.ed.gov/fulltext/ED299131.pdf', read: 'relevant sections', finding: 'Children in France, Israel and the United States used the same few wrong rules for comparing decimals.' },
  { id: 'bk92', cite: "Birenbaum, Kelly & Tatsuoka (1992). Towards a Stable Diagnostic Representation of Students' Errors in Algebra. ETS.", url: 'https://files.eric.ed.gov/fulltext/ED356973.pdf', read: 'full text', finding: '231 students and 34 wrong rules, four of them used here. Many of the rules were unstable. Calls diagnosing them by hand very labour intensive.' },
  { id: 'ga', cite: 'Garelick. Solving Two-Step Equations. Blog post by a maths teacher.', url: 'https://barrygarelick.substack.com/p/13-solving-two-step-equations', read: 'full text', finding: "A teacher's account of students dividing only some of the terms. This is close to the rule used here, not the same, and it is not a study." },
  { id: 'so16', cite: "Sadler & Sonnert (2016). Understanding Misconceptions: Teaching and Learning in Middle School Physical Science. American Educator.", url: 'https://www.aft.org/sites/default/files/ae_spring2016sadler-and-sonnert.pdf', read: 'full text', finding: 'On misconception questions, teachers knew the right answer 82.5% of the time but picked the most common wrong answer only 42.7% of the time. This was science, not maths.' },
  { id: 'be93', cite: 'Bell (1993). Some Experiments in Diagnostic Teaching. Educational Studies in Mathematics 24(1).', url: 'https://eric.ed.gov/?id=EJ471677', read: 'abstract only', finding: 'Teaching built around discussing misconceptions gave gains that, in two of the studies, still held about two months later.' },
  { id: 'sw98', cite: 'Swan (1998). Discussion activities, teacher beliefs, and the learning of mature, low attaining students. NOMAD 6.', url: 'https://ncm.gu.se/wp-content/uploads/2020/06/6_34_007024_swan.pdf', read: 'relevant sections', finding: 'Conflict and discussion materials helped only in classes whose teachers already favoured that way of working.' },
  { id: 'cl24', cite: 'Steinle, Stacey & Price (2024). Can a Short Online Test Diagnose Student Thinking? MERGA.', url: 'https://files.eric.ed.gov/fulltext/ED660979.pdf', read: 'full text', finding: 'SMART::tests, an existing online system that reports stages of understanding and flags misconceptions across 66 topics.' },
];

export type Strength = 'observed' | 'partial' | 'thin';
/** Where each misrule comes from, and how good the evidence for it is. */
export const RULE_SOURCES: Record<TopicId, Record<RuleId, { from: string[]; strength: Strength; note?: string }>> = {
  fractions: {
    'add-across': { from: ['ta84', 'kl81'], strength: 'observed' },
    'bigger-bottom': { from: ['kl81', 'ta84'], strength: 'partial', note: 'Predicted by analysis. The counts do not separate it from similar rules.' },
    'tops-unchanged': { from: ['ta84', 'kl81'], strength: 'observed' },
    'multiply-across': { from: ['ta84', 'kl81'], strength: 'observed' },
    'add-to-scale': { from: ['fh23'], strength: 'partial', note: 'Seen when finding equal fractions, not inside an addition.' },
  },
  subtraction: {
    'smaller-from-larger': { from: ['vl82', 'bb77'], strength: 'observed' },
    'no-payback': { from: ['vl82'], strength: 'observed' },
    'stop-at-zero': { from: ['vl82', 'bb77'], strength: 'observed' },
    'jump-over-zero': { from: ['vl82', 'bb77'], strength: 'observed' },
    'zero-gives-digit': { from: ['vl82', 'bb77'], strength: 'observed' },
    'zero-to-nine': { from: ['bb77', 'vl82'], strength: 'observed' },
  },
  negatives: {
    'swap-round': { from: ['sa22'], strength: 'observed' },
    'two-minuses-plus': { from: ['ke20', 'sa22'], strength: 'observed' },
    'drop-second-sign': { from: ['tt81', 'sa22'], strength: 'partial', note: 'Each half is documented, but in different studies.' },
    'minus-outside': { from: ['sa22'], strength: 'observed' },
    'drop-all-signs': { from: ['ke20', 'sa22'], strength: 'observed' },
  },
  decimals: {
    'whole-number': { from: ['ss03', 'ss04', 're88'], strength: 'observed' },
    'longer-bigger': { from: ['ss03', 're88'], strength: 'observed' },
    'shorter-bigger': { from: ['ss03', 'ss04', 're88'], strength: 'observed' },
    'upside-down': { from: ['ss03', 'ss04'], strength: 'observed' },
    'money': { from: ['ss03'], strength: 'observed' },
  },
  equations: {
    'same-sign-move': { from: ['bk92', 'sa22'], strength: 'observed' },
    'subtract-the-times': { from: ['bk92', 'sa22'], strength: 'observed' },
    'join-unlike': { from: ['bk92'], strength: 'observed' },
    'divide-one-side-part': { from: ['ga'], strength: 'thin', note: 'No study found. One teacher describes something close.' },
    'divide-wrong-way': { from: ['bk92'], strength: 'observed' },
  },
};
