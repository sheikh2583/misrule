# Misrule: Devpost write-up

**Tagline:** Finds the faulty rule behind a wrong maths answer, then shows the student why it cannot be true.

**Theme:** Understand and Diagnose

**Try it:** https://sheikh2583.github.io/misrule/
**Code:** https://github.com/sheikh2583/misrule
**Video (under two minutes):** https://youtu.be/TtzTThFsN3M

**Misrule names the exact faulty rule in a student's head in about five questions. In testing on simulated students who slip on 1 answer in 10, it named the right rule 93.5% of the time and a wrong one 0.1% of the time.**

**See it in two minutes:** open *Play a part*, pick a faulty rule, press *Play to the end*, then *See what the student sees next*. Try to fool it.

---

## The problem

A student writes 1/2 + 1/3 = 2/5. The teacher marks it wrong. The student does ten more, and gets ten more wrong in the same way.

That student is not careless. They have a rule: add the tops, add the bottoms. They are using it perfectly. A cross tells them the answer is wrong, but not that the rule is, so they carry on. Ten more questions are ten more chances to use it.

Researchers have known this for a long time. In 1977 Brown and Burton modelled wrong subtraction answers as faulty procedures and compared them with 1,325 students' tests. VanLehn later found that about 4 in 10 students who made subtraction errors had a rule that could be diagnosed. In a study of Melbourne students, 62% of the 333 followed through Grades 4 to 6 showed whole-number thinking about decimals at some point, for example believing 0.25 is bigger than 0.3 because 25 is bigger than 3.

It is hard to see from the front of a class. The same mark can hide different rules: 1/2 + 1/3 = 2/5, 2/3 and 2/6 are three wrong answers from three different misunderstandings, and each needs a different lesson. In one study, teachers of physical science picked the most common wrong answer to misconception questions only 42.7% of the time, though they knew the right answer 82.5% of the time. Researchers who diagnosed algebra errors by hand called it very labour intensive.

And there are many students to look at. In Bangladesh's 2022 national assessment, 39% of Grade 3 and 30% of Grade 5 students worked at grade level in maths. Across OECD countries, 31% of 15-year-olds were below the basic level in maths in PISA 2022.

**So the problem is this:** marking shows *that* a student is wrong. Teachers and students need to know *why*, quickly enough to act on it.

## What Misrule does

**For a student,** it asks a few questions, chosen one at a time. If the answers fit a faulty rule, it says the rule back in plain words and shows which answers gave it away. Then it asks the student to try their own rule on a problem where it breaks. Someone who adds tops and bottoms gets 1/2 + 1/2 = 2/4, and sees on a bar that they added a half and gained nothing. After that comes a method that works, set beside theirs, and three new questions that their old rule would get wrong.

**For a teacher,** it prints one short worksheet. Paste in the answers and the class is grouped by the rule behind the mistakes, not by score, with something to teach each group. If there is no computer in the room, the printed marking key lets a teacher spot the same rules by eye.

**For anyone judging it,** *Play a part* lets you pretend to hold a faulty rule and watch the app work it out. You can also invent a rule it does not know and see if it admits it.

It covers five topics (adding fractions, column subtraction, negative numbers, comparing decimals, simple equations) and 26 misrules.

---

## 1. Clarity and significance of the problem

- **One clear gap.** Schools collect wrong answers all day and throw away what they say about thinking.
- **It matters early.** These five topics sit under most of secondary maths.
- **It is something a teacher can act on.** A handful of wrong answers becomes one sentence, such as "five students are adding the bottoms", with the lesson that fixes it.
- **It fits classrooms with little equipment.** It is a small web page with no accounts, no server and no running cost. After one full visit it opens offline, and the worksheet and key work on paper.

## 2. Creativity and originality

Researchers built BUGGY for subtraction in the 1970s, and SMART::tests in Melbourne covers 66 topics today. Misrule builds on that work and goes further: it does not stop at naming the rule. It gets the student to break it.

- **The student's own rule is used to break itself.** The usual fix is to correct the answer. Misrule searches every problem it has for the one where that student's rule gives the most plainly impossible result, and lets the student find the contradiction.
- **It tries to prove itself wrong.** Before naming a rule it moves to a kind of question it has not asked, and checks one the rule should get right. A lucky match is not enough.
- **It can say "I cannot tell".** Misrule always weighs "something I do not know" against its other explanations, so when it does name a rule, that means something.
- **It shows the working, not only the answer.** Each misrule is a small program that writes the lines a student would write, so a teacher can compare it with a real exercise book.
- **You can test it from the other side.** Playing the student is the quickest way to see if a diagnosis tool deserves trust.

## 3. Quality of the prototype

The full app is live, not a mock-up.

- **Exact and explainable.** Fractions are calculated exactly. Belief is updated with Bayes' rule, and the next question is the one expected to remove the most uncertainty. *Play a part* shows every belief and why each question was chosen. There is no AI model in the app, so the same answers always lead to the same diagnosis.
- **Tested.** 264 automated tests, including answers for every misrule worked out by hand before the code was written. A separate AI reviewer then rebuilt the rules in Python and compared 1,579 answers, and we fixed the one rule description it found incomplete.
- **Built for real use.** It works on a phone, by keyboard and with reduced motion, and has labels for screen readers. The class page reads a spreadsheet paste and says exactly which entries it could not read.
- **Private.** Names and answers never leave the browser.

The design is a maths exercise book: squared paper with one digit to a square, blue ink for the student, red only for errors, and yellow highlighter only for evidence.

## 4. Evaluation and planning

### The results

We tested Misrule on thousands of simulated students, each following one of its 26 faulty rules and slipping on 1 answer in 10. The published run used a fresh random seed that played no part in choosing the settings.

| What we measured | Result |
|---|---|
| Right rule named | 93.5% |
| Wrong rule named | 0.1% |
| Questions needed, on average | 4.7 |
| Students using the correct method who were given a faulty rule | 0 of 1,000 |

- **It picks better questions.** After three questions its best guess is right 96.1% of the time, against 81.7% with random questions. Random questions need about nine to catch up.
- **It works on paper too.** One printed worksheet finds the rule for 73% to 93% of students, depending on the topic, with no computer in the room.
- **It would rather ask than guess.** When students slip three times as often, wrong names stay under 1%. It says "I cannot tell" instead.

We pushed it much harder than this, with rules it had never met and students who waver. Every result is in the [full evaluation](https://github.com/sheikh2583/misrule/blob/main/docs/evaluation.md), and one command reproduces it.

### The plan from here: into real classrooms

The engine works on simulated students. Next come real ones.

1. **Check the diagnosis (4 weeks, 2 schools, about 60 students aged 10 to 13).** Each student uses Misrule. On the same day a teacher who has not seen the result asks them to explain two answers aloud. We count how often the two agree, beyond chance, and how often Misrule names a rule the interview does not support. *We would only go on if at least 7 in 10 named rules are supported by the interview.*
2. **Check that it lasts.** The same students take a second set of questions after two weeks. This tells teachers how fresh a class report needs to be.
3. **Check that it helps (one term, about 8 classes).** Half the classes get the contradiction step and half get the correct method alone, for the same time. We compare fresh questions two weeks later. Bell found that learning from this kind of teaching still held two months later in two of three experiments, and Swan saw significant gains with teachers who believed in the approach.
4. **Add missing rules.** When a class shows many "I cannot tell" results on the same question, that points to a rule we do not have. With consent, schools could send those answers without names.

### Built for a real classroom from day one

- **Labels do not stick to a child.** The app says "your answers today fit one rule", and only after three matching wrong answers.
- **Teachers can use it straight away.** Each group comes with its rule in plain words and one thing to teach.
- **The evidence is open.** Each rule shows how well published research supports it.

## How it was built

TypeScript, React and Vite, hosted on GitHub Pages. The engine has no dependencies.

**AI use.** Claude Code, an AI coding tool, wrote most of the code and text, helped find and check the sources, and was used for independent reviews of the maths and the code. The app itself contains no AI. Every source listed was opened, and the Evidence page says how much of each was read.

## What we learned

A diagnosis is only useful if a teacher can trust it. So we made Misrule harder to fool: it checks a new kind of question before it names a rule, and it says when it needs more. In testing at 1 slip in 10, it named a wrong rule about once in 1,000 students.

## Main sources

- Brown & Burton (1977), *Diagnostic Models for Procedural Bugs in Basic Mathematics Skills*. https://files.eric.ed.gov/fulltext/ED159036.pdf
- VanLehn (1982), *Empirical Studies of Procedural Flaws, Impasses, and Repairs in Procedural Skills*. https://files.eric.ed.gov/fulltext/ED245880.pdf
- Tatsuoka, ed. (1984), *Analysis of Errors in Fraction Addition and Subtraction Problems*. https://files.eric.ed.gov/fulltext/ED257665.pdf
- Steinle & Stacey (2004), *A Longitudinal Study of Students' Understanding of Decimal Notation*, MERGA 27.
- Birenbaum, Kelly & Tatsuoka (1992), *Towards a Stable Diagnostic Representation of Students' Errors in Algebra*. https://files.eric.ed.gov/fulltext/ED356973.pdf
- Sadler & Sonnert (2016), *Understanding Misconceptions*, American Educator. https://www.aft.org/sites/default/files/ae_spring2016sadler-and-sonnert.pdf
- Bell (1993), *Some Experiments in Diagnostic Teaching* (abstract). https://eric.ed.gov/?id=EJ471677
- Swan (1998), *Discussion activities, teacher beliefs, and the learning of mature, low attaining students*. https://ncm.gu.se/wp-content/uploads/2020/06/6_34_007024_swan.pdf
- ACER India, *Insights and learnings from the National Student Assessment 2022* (slides). https://neqmap.bangkok.unesco.org/wp-content/uploads/2024/01/Session-3-Priyanka-Sharma.pdf
- PISA 2022: OECD average of 69% at Level 2 or above, from the OECD factsheet for Cambodia. https://www.nepcambodia.org/wp-content/uploads/2024/12/Programme-for-International-Student-Assessment-PISA-2022.pdf

The full list, with what was read of each, is on the app's Evidence page.
