# Misrule

**Find the rule behind a wrong maths answer.**

Live app: https://sheikh2583.github.io/misrule-constructed-2026/

A student who writes 1/2 + 1/3 = 2/5 has not guessed. They added the tops and added the bottoms. That is a faulty rule, a *misrule*, and marking the answer wrong does not tell anyone it is there.

Misrule works out which rule a student's answers follow, asks the question that best separates the remaining explanations, and then shows the student a case where their own rule cannot be true. For 1/2 + 1/2 the same rule gives 2/4, so adding a half gained nothing.

![A student's own rule says 100 − 99 = 199, shown as bars where taking 99 away leaves more than the start](docs/screenshots/4-contradiction.png)

![Playing a student with a faulty rule while the app's belief in each rule changes](docs/screenshots/2-play-a-part.png)

It has **not been tested with real students yet**. The results below come from simulated students.

## What you can do with it

- **Start.** Type a wrong answer and see which faulty rules produce it.
- **Check.** Answer a few questions. If your answers fit a rule, see the evidence beside each answer, use that rule on a question where it cannot be true, then see a method that works and try three new questions.
- **Play a part.** Pretend to hold a faulty rule and watch the app's belief change with every answer.
- **Class.** Print a fixed worksheet, paste in a class's answers, and get groups by misrule with something to teach each group. There is a marking key for schools without a computer to hand.
- **Evidence.** The evaluation, including where it fails, and the research behind each rule.

It covers adding fractions, column subtraction, negative numbers, comparing decimals and equations of the form ax + b = c, with 26 misrules between them.

## How it works

Every misrule is a small program that produces the answer *and the working* a student following it would write. All of this is in `src/engine`, in plain TypeScript with exact fractions.

1. **Belief.** The app starts with some belief in each misrule, in the correct method, and in "something I do not know". Each answer updates all of them by Bayes' rule, allowing for a 10% chance of a slip.
2. **Next question.** It asks the question expected to remove the most uncertainty.
3. **Trying to be wrong.** Before naming a rule it moves to a kind of question it has not asked yet, and checks one the rule should get right.
4. **Naming a rule.** It needs at least 90% belief, four questions, three wrong answers that match the rule, and a rule that explains at least three quarters of the wrong answers. When answers are given by tapping, the rule must also have led to two different buttons, so tapping one button over and over never earns a rule. Otherwise it says it cannot tell.
5. **Contradiction.** It searches for the problem where that rule's answer is most plainly impossible. The student uses their own rule on it, and the app draws what they wrote.

There is no AI model, account, server or tracking. Answers stay in the browser. After one full visit it also opens without a connection.

## Results on simulated students

Each simulated student follows one of the app's own rules and sometimes makes a near-miss slip. This tests the method, not how real students think.

| Simulated students who hold a misrule | Slip on 1 answer in 10 | Slip on 3 in 10 |
|---|---|---|
| Right rule named | 93.5% | 58.4% |
| Said "I cannot tell" | 6.1% | 39.9% |
| Wrong rule named | 0.1% | 0.8% |
| Wrongly called secure | 0.3% | 1.0% |
| Questions asked, on average | 4.7 | 6.2 |

- **Choosing the question matters.** After three questions the best guess is right 96.1% of the time when the app chooses them, and 81.7% when they are drawn at random. After eight the gap is smaller: 99.7% and 94.9%.
- **False alarms.** None of 1,000 simulated students who use the correct method and slip on 1 answer in 10 was given a misrule. At 3 slips in 10 it was 0.8%.
- **The printed worksheet is weaker** than the live check. It found the rule for 72.9% (negative numbers) to 93.2% (fractions) of students.

Where it struggles:

- **A rule the app has never met.** Each misrule was removed in turn, and students who hold it were tested. The app rightly said "I cannot tell" 73.6% of the time, but named a different rule 12.3% of the time and called the student secure 14.1% of the time. Wrong names were most common in decimals, where there are only three possible answers. Students who held one of the rules for negative numbers, or one of those for decimals, were called secure about 88% of the time.
- **Students who waver.** When students used their misrule only 7 times in 10, it was found 69.9% of the time, and 12.6% were wrongly called secure. At 5 times in 10 it was found 34.7% of the time.
- **Students with no single rule.** Given a different wrong rule for every question, the app should name nothing. It named one for 8.1% (subtraction) to 31.3% (negative numbers) of them.

Full tables: [docs/evaluation.md](docs/evaluation.md). They come from `npm run eval` with a fixed seed.

## Run it

Needs Node 22 or later.

```
npm install
npm run dev        # open the app
npm test           # run the tests
npm run build      # type check and build into dist/
npm run eval       # repeat the evaluation, about a minute
```

`npm run eval -- --seed 7` runs the evaluation on another seed and only prints the result.

## Adding a misrule

Add an entry to `misrules` in the topic's file in `src/engine/topics`. It needs a name, the rule in the student's words, why it is tempting, what to teach, when it applies, and a `solve` function that returns the answer and working. Add its source to `src/data/sources.ts`. The tests will tell you if any existing rule cannot be told apart from it.

## Where the rules come from

The rules are based on published work on systematic errors, starting with Brown and Burton's BUGGY and VanLehn's studies of subtraction, Tatsuoka's group on fractions and signed numbers, Steinle and Stacey on decimals, and Birenbaum and others on algebra. Every source was opened and is listed in the app with how much was read. Three rules are only partly supported by what we found, and one rests on a teacher's account rather than a study. The app marks them.

## How it was made

Built by sheikh2583 with Claude Code, an AI coding tool, which wrote most of the code and text and helped find and check sources. The app itself does not use AI.

## Licence

[MIT](LICENSE). The fonts, Andika and Kalam, are under the SIL Open Font License.
