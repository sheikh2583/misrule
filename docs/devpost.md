# Misrule: Devpost write-up

**Tagline:** Finds the faulty rule behind a wrong maths answer, then shows the student why it cannot be true.

**Theme:** Understand and Diagnose

**Try it:** https://sheikh2583.github.io/misrule-constructed-2026/
**Code:** https://github.com/sheikh2583/misrule-constructed-2026
**Video (under two minutes):** https://youtu.be/0iGf7Gf1nKc

**Misrule works out which faulty rule a student's answers follow, usually in about five questions, then lets the student see why that rule cannot be true.** On simulated students using one of its 26 rules and slipping on 1 answer in 10, it named the right rule 93.5% of the time and a wrong one 0.1% of the time.

**See it in two minutes:** open *Play a part*, pick a faulty rule, press *Play to the end*, then *See what the student sees next*. Try to fool it.

## The problem

A student writes 1/2 + 1/3 = 2/5. The teacher marks it wrong. The student does ten more, and gets ten more wrong in the same way.

That student is not careless. They have a rule: add the tops, add the bottoms. They are using it perfectly. A cross tells them the answer is wrong, but not that the rule is, so ten more questions are ten more chances to use it.

This is common, and hard to see from the front of a class:

- About **4 in 10** students who made subtraction errors had a faulty rule that could be diagnosed (VanLehn, 1982).
- **62%** of 333 Melbourne students showed whole-number thinking about decimals at some point in Grades 4 to 6, such as believing 0.25 is bigger than 0.3 because 25 is bigger than 3 (Steinle & Stacey, 2004).
- Physical science teachers knew the right answer to misconception questions **82.5%** of the time, but picked the most common wrong answer only **42.7%** of the time (Sadler & Sonnert, 2016).

Marking shows *that* a student is wrong. Teachers and students need to know *why*, quickly enough to act on it.

## The idea

**What if a wrong answer is the right use of a wrong rule?** Then a page of mistakes is not a low score. It is evidence, and it can be read.

Researchers built BUGGY to read subtraction errors in the 1970s, and SMART::tests in Melbourne covers 66 topics today. Misrule builds on that work and takes the next step: it gets the student to break the rule themselves.

## The solution

**For a student.** Misrule asks a few questions, each chosen to tell the possible rules apart. It says the rule back in plain words and shows which answers gave it away. Then the student uses their own rule on a problem where it falls apart. Someone who adds tops and bottoms gets 1/2 + 1/2 = 2/4, and sees on a bar that they added a half and gained nothing. A method that works comes next, with three new questions the old rule would get wrong.

**For a teacher.** Print one short worksheet and paste in the answers. The class is grouped by the rule behind the mistakes, not by score, with something to teach each group: "five students are adding the bottoms". With no computer in the room, the printed marking key does the same job by eye.

**For a judge.** *Play a part* lets you pretend to hold a faulty rule and watch the app work it out, with every belief and every choice of question on show.

It covers 26 faulty rules in five topics: adding fractions, column subtraction, negative numbers, comparing decimals and simple equations. It works on a phone and by keyboard, has labels for screen readers, needs no account, and opens offline after one full visit. Names and answers never leave the browser.

## Results

We tested Misrule on thousands of simulated students, each following one of its 26 rules and slipping on 1 answer in 10. The random seed behind the published results played no part in choosing the settings.

- **93.5%** were given the right rule, and **0.1%** a wrong one.
- **4.7 questions** were needed on average.
- **0 of 1,000** students using the correct method were given a faulty rule.
- **96.1%** of its best guesses were right after three questions, against 81.7% when questions were picked at random.
- **73% to 93%** of students were diagnosed from one printed worksheet, depending on the topic.

[The full evaluation](https://github.com/sheikh2583/misrule-constructed-2026/blob/main/docs/evaluation.md) also covers heavier slipping, students who waver between methods and rules the app has never seen. One command reproduces it.

## How it was built

TypeScript, React and Vite, on GitHub Pages. Each faulty rule is a small program that writes the lines a student would write. The app compares a student's answers with all of them, updates its belief with Bayes' rule, and asks the question expected to tell it most. There is no AI model inside, so the same answers always lead to the same diagnosis.

380 automated tests check it, including answers for every rule worked out by hand before the code was written.

**AI use.** Claude Code, an AI coding tool, wrote most of the code and text, helped find and check the sources, and was used for independent reviews of the maths and the code.

## Challenges

- **Different rules can give the same answer.** So Misrule picks questions that separate them, and tries a new kind of question before it names one. A lucky match is not enough.
- **A wrong label can stick to a child.** So it only names a rule after three matching wrong answers, says "your answers today fit one rule", and has "I cannot tell" as a real answer. When students held a rule it had never seen, it chose that answer 73.6% of the time.

## What comes next: real classrooms

1. **Check the diagnosis.** Four weeks, 2 schools, about 60 students aged 10 to 13. A teacher who has not seen Misrule's result asks each student to explain two answers aloud, and we count how often the two agree. *We go on only if the interviews support at least 7 in 10 of the rules it names.*
2. **Check that it lasts.** The same students answer a second set of questions two weeks later, which tells teachers how fresh a class report needs to be.
3. **Check that it helps.** One term, about 8 classes. Half break their own rule and half see only the correct method, for the same time. We compare fresh questions two weeks later. In Bell's work on this kind of teaching, learning still held two months later in two of three experiments.
4. **Add missing rules.** When many students in a class get "I cannot tell" on the same question, that points to a rule we do not have yet.

## Main sources

- Brown & Burton (1977), *Diagnostic Models for Procedural Bugs in Basic Mathematics Skills*. https://files.eric.ed.gov/fulltext/ED159036.pdf
- VanLehn (1982), *Empirical Studies of Procedural Flaws, Impasses, and Repairs in Procedural Skills*. https://files.eric.ed.gov/fulltext/ED245880.pdf
- Steinle & Stacey (2004), *A Longitudinal Study of Students' Understanding of Decimal Notation*, MERGA 27.
- Sadler & Sonnert (2016), *Understanding Misconceptions*, American Educator. https://www.aft.org/sites/default/files/ae_spring2016sadler-and-sonnert.pdf
- Bell (1993), *Some Experiments in Diagnostic Teaching* (abstract). https://eric.ed.gov/?id=EJ471677

The full list, with what was read of each, is on the app's Evidence page.
