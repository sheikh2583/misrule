# Misrule: Devpost write-up

**Tagline:** Finds the faulty rule behind a wrong maths answer, then shows the student why it cannot be true.

**Theme:** Understand and Diagnose

**Try it:** https://sheikh2583.github.io/misrule/
**Code:** https://github.com/sheikh2583/misrule
**Video (under two minutes):** https://youtu.be/TtzTThFsN3M

**If you have two minutes:** open *Play a part*, pick a faulty rule, press *Play to the end*, then *See what the student sees next*.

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
- **It is specific.** We do not claim to fix maths learning. We turn a handful of wrong answers into a sentence a teacher can act on, such as "five students are adding the bottoms".
- **It fits classrooms with little equipment.** It is a small web page with no accounts, no server and no running cost. After one full visit it opens offline, and the worksheet and key work on paper.

## 2. Creativity and originality

Diagnosing faulty rules is not new, and we want to be fair to the work before us. BUGGY did it for subtraction in the 1970s, and SMART::tests in Melbourne does it today across 66 topics. What we think is different here:

- **The student's own rule is used to break itself.** Most tools correct the answer. Misrule searches every problem it has for the one where that student's rule gives the most plainly impossible result, and lets the student find the contradiction.
- **It tries to prove itself wrong.** Before naming a rule it moves to a kind of question it has not asked, and checks one the rule should get right. We added this because our own tests showed it confusing two subtraction rules.
- **It can say "I cannot tell".** One of its explanations is always "something I do not know". Guessing would put a false label on a child.
- **It shows the working, not only the answer.** Each misrule is a small program that writes the lines a student would write, so a teacher can compare it with a real exercise book.
- **You can test it from the other side.** Playing the student is the quickest way to see if a diagnosis tool deserves trust.

## 3. Quality of the prototype

The full app is live, not a mock-up.

- **Exact and explainable.** Fractions are calculated exactly. Belief is updated with Bayes' rule, and the next question is the one expected to remove the most uncertainty. *Play a part* shows every belief and why each question was chosen. There is no AI model in the app, so the same answers always lead to the same diagnosis.
- **Tested.** 264 automated tests, including answers for every misrule worked out by hand before the code was written. A separate AI reviewer then rebuilt the rules in Python and compared 1,579 answers. The 19 that differed all came from one rule whose description left out half of what it did. We fixed the description.
- **Built for real use.** It works on a phone, by keyboard and with reduced motion, and has labels for screen readers. The class page reads a spreadsheet paste and says exactly which entries it could not read.
- **Private.** Names and answers never leave the browser.

The design is a maths exercise book: squared paper with one digit to a square, blue ink for the student, red only for errors, and yellow highlighter only for evidence.

## 4. Evaluation and planning

### What we have tested so far

**Only simulated students, no real ones.** Each simulated student follows one of the app's own rules and sometimes slips by a near miss. The app always assumes 1 slip in 10 and is not told the real rate. The settings were chosen on other random seeds and fixed before the published run, which used a new seed after the code review.

| Simulated students who hold a misrule | Slip on 1 answer in 10 | Slip on 3 in 10 |
|---|---|---|
| Right rule named | 93.5% | 58.6% |
| Said "I cannot tell" | 6.1% | 39.6% |
| Wrong rule named | 0.1% | 0.9% |
| Wrongly called secure | 0.3% | 1.0% |
| Questions asked, on average | 4.7 | 6.1 |

- **Choosing the question matters.** After three questions the best guess is right 96.1% of the time when the app chooses them, and 81.7% when they are drawn at random. After eight the gap is smaller: 99.7% and 94.9%.
- **False alarms.** None of 1,000 simulated students who use the correct method and slip on 1 answer in 10 was given a misrule. At 3 slips in 10 it was 0.7%.
- **The printed worksheet is weaker** than the live check. It found the rule for 72.9% (negative numbers) to 93.2% (fractions) of students.

We also looked for ways to break it, and found some:

- **A rule the app has never met.** We removed each misrule in turn and tested students who hold it. The app rightly said "I cannot tell" 73.5% of the time, but named a different rule 12.4% of the time and called the student secure 14.1% of the time. Wrong names were most common in decimals, where there are only three possible answers. Students who held one of the rules for negative numbers, or one of those for decimals, were called secure about 88% of the time.
- **Students who waver.** When students used their misrule only 7 times in 10, it was found 69.8% of the time, and 12.4% were wrongly called secure. At 5 times in 10 it was found 34.8% of the time.
- **Students with no single rule.** Given a different wrong rule for every question, the app should name nothing. It named one for 8.1% (subtraction) to 31.3% (negative numbers) of them.

These numbers show that the method works when a student really does follow one rule. They do not show how often real students do.

### What we would do next

1. **Check the diagnosis (4 weeks, 2 schools, about 60 students aged 10 to 13).** Each student uses Misrule. On the same day a teacher who has not seen the result asks them to explain two answers aloud. We count how often the two agree, beyond chance, and how often Misrule names a rule the interview does not support. *We would only go on if at least 7 in 10 named rules are supported by the interview.*
2. **Check that it lasts.** The same students take a second set of questions after two weeks. In VanLehn's data, rules often changed within days. If ours do too, the class report should carry a "use by" date.
3. **Check that it helps (one term, about 8 classes).** Half the classes get the contradiction step and half get the correct method alone, for the same time. We compare fresh questions two weeks later. Earlier studies of teaching with contradictions are encouraging but mixed: Bell found learning still held two months later in two of three experiments, while Swan found that gains depended on the teacher.
4. **Add missing rules.** When a class shows many "I cannot tell" results on the same question, that points to a rule we do not have. With consent, schools could send those answers without names.

### Risks, and what we do about them

| Risk | What we do |
|---|---|
| A wrong label sticks to a child | The app says "your answers today fit one rule", needs three matching wrong answers, and says when it cannot tell |
| Teachers get a report and do not use it, as VanLehn saw with earlier reports | Each group comes with the rule in plain words and one thing to teach, with no codes to learn |
| Real students are less tidy than simulated ones | We tested students who waver and report the lower numbers. Step 1 above measures it properly |
| Some rules have weak research behind them | The Evidence page marks each rule as seen in students, partly supported, or thin |

## How it was built

TypeScript, React and Vite, hosted on GitHub Pages. The engine has no dependencies.

**AI use.** Claude Code, an AI coding tool, wrote most of the code and text, helped find and check the sources, and was used for independent reviews of the maths and the code. The app itself contains no AI. Every source listed was opened, and the Evidence page says how much of each was read.

## What we learned

The first version found rules in fewer than three questions and looked excellent. Then we tried students with no single rule, and it named one for about two in three of them. Making it slower and more willing to say "I cannot tell" was the most useful change we made.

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
