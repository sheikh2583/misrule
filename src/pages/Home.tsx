import { useMemo, useState } from 'react';
import { answerKey, explain, getTopic, nextQuestion, splitsFor, type Answer, type Problem, type TopicId } from '../engine';
import { AnswerBox } from '../ui/AnswerBox';
import { Maths, Working } from '../ui/Maths';
import { go } from '../ui/route';
import { TopicPicker } from '../ui/TopicPicker';

/** Questions that show several different rules at once, so the first screen has plenty to find. */
const OPENERS: Record<TopicId, Problem[]> = {
  fractions: [{ topic: 'fractions', a: { n: 1, d: 2 }, b: { n: 1, d: 3 } }, { topic: 'fractions', a: { n: 1, d: 4 }, b: { n: 3, d: 8 } }, { topic: 'fractions', a: { n: 2, d: 3 }, b: { n: 1, d: 4 } }],
  subtraction: [{ topic: 'subtraction', top: 403, bottom: 128 }, { topic: 'subtraction', top: 52, bottom: 18 }, { topic: 'subtraction', top: 500, bottom: 243 }],
  negatives: [{ topic: 'negatives', a: -3, op: '-', b: 5 }, { topic: 'negatives', a: -7, op: '+', b: 3 }, { topic: 'negatives', a: 5, op: '-', b: -3 }],
  decimals: [{ topic: 'decimals', left: '0.25', right: '0.3' }, { topic: 'decimals', left: '0.4', right: '0.03' }, { topic: 'decimals', left: '0.634', right: '0.63' }],
  equations: [{ topic: 'equations', a: 8, b: 1, c: 5 }, { topic: 'equations', a: 3, b: 4, c: 19 }, { topic: 'equations', a: 2, b: -3, c: 7 }],
};
const FIRST: Record<TopicId, string> = { fractions: '2/5', subtraction: '325', negatives: '8', decimals: 'left', equations: '2' };

/** The answer from the first screen, carried into the check so it is not asked again. */
export const handOver: { current: { problem: Problem; answer: Answer } | null } = { current: null };

export function Home() {
  const [topicId, setTopicId] = useState<TopicId>('fractions');
  const [index, setIndex] = useState(0);
  const topic = getTopic(topicId);
  const problem = OPENERS[topicId][index];
  const [answer, setAnswer] = useState<Answer>(() => topic.parse('2/5', problem)!);
  const [boxKey, setBoxKey] = useState(0);

  const show = (id: TopicId, i: number) => {
    const t = getTopic(id), p = OPENERS[id][i];
    const wrong = splitsFor(t, p).find(s => !s.ruleIds.includes('correct'))!.answer;
    setTopicId(id); setIndex(i); setBoxKey(k => k + 1);
    setAnswer(i === 0 ? t.parse(FIRST[id], p)! : wrong);
  };
  // The right answer goes last, since the wrong ones are the interesting ones here.
  const splits = useMemo(() => { const [right, ...rest] = splitsFor(topic, problem); return [...rest, right]; }, [topic, problem]);
  const found = explain(topic, problem, answer);
  const next = nextQuestion(topic, [{ problem, answer }]);
  const text = topic.answerText(answer, problem);

  return (
    <>
      <h1>A wrong answer often follows a rule</h1>
      <p className="lead">Type a wrong answer, or tap one below. You will see which faulty rule produces it.</p>
      <TopicPicker value={topicId} onChange={id => show(id, 0)} />

      <div className="desk">
        <section className="desk-sum" aria-label="Question">
          <AnswerBox key={`${topic.text(problem)}${boxKey}`} topic={topic} problem={problem} onAnswer={setAnswer} start={answer.kind === 'num' ? answer.shown : ''} chosen={answer.kind === 'pick' ? answer.pick : undefined} />
          {topicId !== 'decimals' && <><p className="hint">Answers to try</p>
          <div className="chips">
            {splits.map(s => (
              <button key={answerKey(s.answer)} className="chip" aria-pressed={answerKey(s.answer) === answerKey(answer)} onClick={() => { setAnswer(s.answer); setBoxKey(k => k + 1); }}>
                <Maths>{topic.answerText(s.answer, problem)}</Maths>
              </button>
            ))}
          </div></>}
          <button className="link" onClick={() => show(topicId, (index + 1) % OPENERS[topicId].length)}>Change the question</button>
        </section>

        <section className="desk-found" aria-live="polite" aria-label="Rules that give this answer">
          {found.isCorrect ? (
            <>
              <h2>That is right</h2>
              {found.rules.length > 0
                ? <p>But {found.rules.length === 1 ? 'one faulty rule gets' : `${found.rules.length} faulty rules get`} this question right too, so one correct answer does not prove the method.</p>
                : <p>No faulty rule here gives this answer, so this question is good at spotting the real method.</p>}
            </>
          ) : found.rules.length ? (
            <h2>{found.rules.length === 1 ? 'One rule gives this answer' : `${found.rules.length} rules give this answer`}</h2>
          ) : (
            <>
              <h2>No rule here gives this answer</h2>
              <p>It may be a slip, or a rule the app has not met. It will not guess from this.</p>
            </>
          )}
          {found.rules.slice(0, 3).map(({ rule, worked }) => (
            <article key={rule.id} className="found">
              <h3>{rule.name}</h3>
              <blockquote>{rule.says}</blockquote>
              <Working worked={worked} />
            </article>
          ))}
          {found.isCorrect && found.rules.length === 0 && <Working worked={found.right} />}
          {next && (
            <div className="next">
              <p>One answer is only a clue. The question that would tell us most next is <strong className="hand"><Maths>{topic.text(next.problem)}</Maths></strong></p>
              <button className="button" onClick={() => { handOver.current = { problem, answer }; go('check', { topic: topicId, from: 'start' }); }}>Carry on from “<Maths>{text}</Maths>”</button>
            </div>
          )}
        </section>
      </div>

      <h2 id="contents">What is in this book</h2>
      <ul className="contents">
        <li><a href="#/check">Check my own method</a><span>A few questions, the rule you seem to be using, and a test of whether it can be true</span></li>
        <li><a href="#/play">Play a part</a><span>Pretend to be a student with a faulty rule and watch the app work it out</span></li>
        <li><a href="#/class">Check a whole class</a><span>Print one worksheet, paste in the answers, and see who needs what</span></li>
        <li><a href="#/evidence">Evidence</a><span>How well it works on simulated students, where it fails, and the research behind the rules</span></li>
      </ul>
    </>
  );
}
