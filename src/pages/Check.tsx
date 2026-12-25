import { useMemo, useState } from 'react';
import { ALL_TOPICS, assess, getTopic, nextQuestion, seeded, type Response, type TopicId } from '../engine';
import { AnswerBox } from '../ui/AnswerBox';
import { Lesson, NoRule } from '../ui/Lesson';
import { StepHeading } from '../ui/Maths';
import { go } from '../ui/route';
import { isTopic } from '../ui/TopicPicker';
import { handOver } from './Home';

export function Check({ params }: { params: URLSearchParams }) {
  const wanted = params.get('topic');
  const topicId = isTopic(wanted) ? wanted : null;
  if (!topicId) return <Choose />;
  return <Run topicId={topicId} carried={params.has('from')} />;
}

function Choose() {
  return (
    <>
      <h1>Check my method</h1>
      <p className="lead">Pick a topic and answer a few questions the way you normally would. There is no score. It usually takes 4 to 6 questions.</p>
      <ul className="contents">
        {ALL_TOPICS.map(t => <li key={t.id}><a href={`#/check?topic=${t.id}`}>{t.title}</a><span>Such as {t.text(t.pool[Math.floor(t.pool.length / 2)])}</span></li>)}
      </ul>
      <p>Your answers stay on this device and are forgotten when you close the page.</p>
    </>
  );
}

function Run({ topicId, carried }: { topicId: TopicId; carried: boolean }) {
  const topic = getTopic(topicId);
  const [seen, setSeen] = useState<Response[]>(() => (carried && handOver.current?.problem.topic === topicId ? [handOver.current] : []));
  const [random] = useState(() => seeded(Math.floor(Math.random() * 2 ** 31)));
  const verdict = useMemo(() => assess(topic, seen), [topic, seen]);
  const question = useMemo(() => (verdict.done ? null : nextQuestion(topic, seen, random)), [topic, seen, verdict, random]);

  if (verdict.kind === 'misrule') return <Lesson topic={topic} ruleId={verdict.ruleId!} seen={seen} onRestart={() => go('check')} />;
  if (!question) return <NoRule topic={topic} verdict={verdict} seen={seen} onRestart={() => go('check')} />;
  return (
    <>
      <StepHeading key={seen.length} first={seen.length === 0}>{topic.title}, question {seen.length + 1}</StepHeading>
      <p>{topic.ask} {seen.length === 0 && 'Use your usual method, even if you are not sure of it.'}</p>
      <AnswerBox key={topic.text(question.problem)} topic={topic} problem={question.problem} focus submit="Next" onAnswer={answer => setSeen([...seen, { problem: question.problem, answer }])} />
      {seen.length > 0 && <button className="link" onClick={() => setSeen(seen.slice(0, -1))}>Go back one question</button>}
      <p className="hint">You will see how you did at the end. There are {topic.maxQuestions} questions at most.</p>
    </>
  );
}
