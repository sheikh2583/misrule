import { useEffect, useMemo, useState } from 'react';
import { applyRule, assess, CORRECT, findRule, getTopic, nextQuestion, posterior, type Response, type RuleId, type TopicId } from '../engine';
import { AnswerBox } from '../ui/AnswerBox';
import { BeliefBars } from '../ui/Belief';
import { Lesson, NoRule } from '../ui/Lesson';
import { Maths, StepHeading } from '../ui/Maths';
import { TopicPicker } from '../ui/TopicPicker';

export function Play() {
  const [topicId, setTopicId] = useState<TopicId>('subtraction');
  const [role, setRole] = useState<RuleId | null>(null);
  const topic = getTopic(topicId);
  if (role) return <Act key={role} topicId={topicId} role={role} onLeave={() => setRole(null)} />;
  return (
    <>
      <h1>Play a part</h1>
      <p className="lead">Pretend to be a student who believes one of these rules. Answer the way they would, and watch the app work out which one you picked.</p>
      <TopicPicker value={topicId} onChange={setTopicId} />
      <ul className="roles">
        {topic.misrules.map(r => (
          <li key={r.id}><button onClick={() => setRole(r.id)}><span className="hand">“{r.says}”</span><span>{r.name}</span></button></li>
        ))}
        <li><button onClick={() => setRole(CORRECT)}><span className="hand">“I know how to do this.”</span><span>Uses the correct method</span></button></li>
        <li><button onClick={() => setRole('own')}><span className="hand">“I have a rule of my own.”</span><span>Make up a rule the app does not know, and see if it admits it</span></button></li>
      </ul>
    </>
  );
}

function Act({ topicId, role, onLeave }: { topicId: TopicId; role: RuleId; onLeave: () => void }) {
  const topic = getTopic(topicId);
  const [seen, setSeen] = useState<Response[]>([]);
  const [auto, setAuto] = useState(false);
  const [open, setOpen] = useState(false);
  const verdict = useMemo(() => assess(topic, seen), [topic, seen]);
  const belief = useMemo(() => posterior(topic, seen), [topic, seen]);
  const question = useMemo(() => (verdict.done ? null : nextQuestion(topic, seen)), [topic, seen, verdict]);
  const own = role === 'own';
  const mine = question && !own ? applyRule(topic, role, question.problem)!.answer : null;
  const answer = (a: Response['answer']) => question && setSeen([...seen, { problem: question.problem, answer: a }]);

  useEffect(() => {
    if (!auto || !mine) return;
    const id = setTimeout(() => answer(mine), 1100);
    return () => clearTimeout(id);
  });

  if (!question && !open) {
    const hit = verdict.kind === 'misrule' ? verdict.ruleId === role : verdict.kind === 'secure' && role === CORRECT;
    // With an invented rule there is no right name to find, so say what happened and leave the judging to the player.
    const heading = own
      ? { misrule: 'It matched your rule to one it knows', secure: 'It thinks your method works', unclear: 'It admits it does not know', asking: '' }[verdict.kind]
      : hit ? `Found in ${seen.length} questions` : 'It did not get this one';
    const named = verdict.kind === 'misrule' ? findRule(topic, verdict.ruleId!).name : verdict.kind === 'secure' ? 'the correct method' : null;
    return (
      <>
        <StepHeading>{heading}</StepHeading>
        {named ? <p>The app says: <mark>{named}</mark>. {own ? (verdict.kind === 'misrule' ? 'If that is not the rule you had in mind, yours gave the same answers on most of these questions.' : 'If your rule is a faulty one, it still gave the right answer to nearly all of these questions.') : `You were playing: ${findRule(topic, role).name.toLowerCase()}.`}</p>
          : <p>Your answers did not match any rule closely enough, so it did not name one.</p>}
        <BeliefBars topic={topic} belief={belief} secret={role} />
        <div className="row">
          {verdict.kind !== 'unclear' && <button className="button" onClick={() => setOpen(true)}>{verdict.kind === 'misrule' ? 'See what the student sees next' : 'See what the student sees'}</button>}
          <button className="button plain" onClick={onLeave}>Play another part</button>
        </div>
      </>
    );
  }
  if (!question) return verdict.kind === 'misrule'
    ? <Lesson topic={topic} ruleId={verdict.ruleId!} seen={seen} onRestart={onLeave} />
    : <NoRule topic={topic} verdict={verdict} seen={seen} onRestart={onLeave} />;

  return (
    <>
      <div className="part">
        <p>You are playing a student who thinks</p>
        <blockquote>{own ? 'A rule of your own. Keep it the same for every question.' : role === CORRECT ? 'I know how to do this.' : findRule(topic, role).says}</blockquote>
        <button className="link" onClick={onLeave}>Change part</button>
      </div>
      <div className="split">
        <div>
          <StepHeading key={seen.length} first={auto || seen.length === 0}>Question {seen.length + 1}</StepHeading>
          <p>{topic.ask}</p>
          <AnswerBox key={topic.text(question.problem)} topic={topic} problem={question.problem} focus={!auto} submit="Next" onAnswer={answer} />
          {mine && (
            <p className="cue">Your rule gives <strong className="hand"><Maths>{topic.answerText(mine, question.problem)}</Maths></strong>
              <span className="row"><button className="button plain" onClick={() => answer(mine)}>Write that</button><button className="button plain" aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto ? 'Stop' : 'Play to the end'}</button></span>
            </p>
          )}
        </div>
        <div>
          <h2>What the app thinks</h2>
          <BeliefBars topic={topic} belief={belief} secret={role} />
          <h2>Why this question</h2>
          <p>{question.splits.length > 1 ? `It has ${question.splits.length} possible answers, and each points to a different explanation.` : 'It moves to a different kind of question to try to prove the leading rule wrong.'}</p>
          <ul className="splits">
            {question.splits.map((s, i) => (
              <li key={i}><span className="hand"><Maths>{topic.answerText(s.answer, question.problem)}</Maths></span><span>{s.ruleIds.map(id => findRule(topic, id).name).join('; ')}</span></li>
            ))}
          </ul>
        </div>
      </div>
      {seen.length > 0 && <EvidenceSoFar topicId={topicId} seen={seen} />}
    </>
  );
}

function EvidenceSoFar({ topicId, seen }: { topicId: TopicId; seen: Response[] }) {
  const topic = getTopic(topicId);
  return <p className="sofar">Answers so far: {seen.map((r, i) => <span key={i} className="hand"><Maths>{r.problem.topic === 'decimals' ? topic.answerText(r.answer, r.problem) : r.problem.topic === 'equations' ? `${topic.text(r.problem)}, ${topic.answerText(r.answer, r.problem)}` : `${topic.text(r.problem)} = ${topic.answerText(r.answer, r.problem)}`}</Maths></span>)}</p>;
}
