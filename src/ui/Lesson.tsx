import { useEffect, useMemo, useRef, useState } from 'react';
import { applyRule, CORRECT, findRule, fitOf, recheckQuestions, ruleBreaker, sameAnswer, tryRule, type AnyTopic, type Attempt, type Problem, type Response, type RuleId, type Verdict } from '../engine';
import { AnswerBox } from './AnswerBox';
import { Maths, StepHeading, Working } from './Maths';
import { Picture } from './Picture';

/** Each answer beside what it says about the rule. */
export function EvidenceList({ topic, ruleId, seen }: { topic: AnyTopic; ruleId?: RuleId; seen: Response[] }) {
  return (
    <ol className="evidence">
      {seen.map((r, i) => {
        const right = applyRule(topic, CORRECT, r.problem)!;
        const ok = sameAnswer(right.answer, r.answer);
        const fit = ruleId ? fitOf(topic, ruleId, r) : null;
        return (
          <li key={i}>
            <span className="hand"><Maths>{topic.text(r.problem)}</Maths></span>
            <span className={`hand given${fit === 'match' ? ' lit' : ''}`}><Maths>{topic.answerText(r.answer, r.problem)}</Maths></span>
            <span className="note">
              {fit === 'match' ? 'Exactly what this rule gives' : fit === 'silent' ? 'Right, and this rule gets it right too' : ok ? 'Right' : ruleId ? 'Does not fit this rule, so perhaps a slip' : <>Not right. It should be <Maths>{topic.answerText(right.answer, r.problem)}</Maths></>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

type Stage = 'found' | 'test' | 'method' | 'recheck' | 'end';

/** From a named rule to a contradiction, the correct method, and three fresh questions. */
export function Lesson({ topic, ruleId, seen, onRestart, intro }: { topic: AnyTopic; ruleId: RuleId; seen: Response[]; onRestart: () => void; intro?: React.ReactNode }) {
  const [stage, setStage] = useState<Stage>('found');
  const [draft, setDraft] = useState('');
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [reply, setReply] = useState<'no' | 'yes' | null>(null);
  const [again, setAgain] = useState<Response[]>([]);
  const [tried, setTried] = useState<Problem[]>([]);
  const outcome = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (reply) outcome.current?.focus(); }, [reply]);
  const rule = findRule(topic, ruleId);
  const breaker = useMemo(() => ruleBreaker(topic, ruleId), [topic, ruleId]);
  const fresh = useMemo(() => recheckQuestions(topic, ruleId, [...seen.map(r => r.problem), breaker.problem, ...tried]), [topic, ruleId, seen, breaker, tried]);

  if (stage === 'found') {
    const matches = seen.filter(r => fitOf(topic, ruleId, r) === 'match').length;
    return (
      <>
        {intro}
        <StepHeading>Your answers today fit one rule</StepHeading>
        <blockquote className="big">{rule.says}</blockquote>
        <p>{matches} of your {seen.length} answers are wrong in exactly the way this rule would make them wrong.</p>
        <EvidenceList topic={topic} ruleId={ruleId} seen={seen} />
        <p className="aside"><strong>Why it feels right.</strong> {rule.tempting}</p>
        <button className="button" onClick={() => setStage('test')}>Test this rule</button>
      </>
    );
  }

  if (stage === 'test' && !attempt) {
    return (
      <>
        <StepHeading key="ask">Use your rule on this one</StepHeading>
        <blockquote>{rule.says}</blockquote>
        <p className="hint">Do exactly what the rule says, even if the answer looks odd.</p>
        <AnswerBox topic={topic} problem={breaker.problem} submit="See what happens" start={draft} onAnswer={a => { setDraft(a.kind === 'num' ? a.shown : ''); setAttempt(tryRule(topic, ruleId, a)); }} />
        <button className="link" onClick={() => setAttempt(tryRule(topic, ruleId, null))}>I'm not sure what it gives</button>
      </>
    );
  }

  if (stage === 'test' && attempt) {
    const { kind, yours, drawn } = attempt;
    const wrote = <strong className="hand"><Maths>{topic.answerText(drawn, breaker.problem)}</Maths></strong>;
    const asking = kind !== 'right' && !reply;
    return (
      <>
        <StepHeading key="look">{kind === 'right' ? 'That is the right answer' : yours ? 'Now look at your answer' : kind === 'other' ? 'That is not what your rule gives' : 'This is what your rule gives'}</StepHeading>
        {kind === 'right' && <p>Well done. You worked this one out without the rule, so part of you already does it another way. Here is what the old rule would have given.</p>}
        {kind === 'other' && !yours && <p>It is not the right answer either, so it may be a slip. Here is what your rule gives.</p>}
        <div className="split">
          <div>
            <p className="sum"><Maths>{topic.text(breaker.problem)}</Maths></p>
            {yours ? <p>{breaker.problem.topic === 'decimals' ? 'You said:' : 'You wrote'} {wrote}</p> : <Working worked={breaker.theirs} />}
          </div>
          <div><Picture problem={breaker.problem} theirs={drawn} right={breaker.right.answer} yours={yours} /></div>
        </div>
        {asking && (
          <div className="ask-row">
            <h2>Look at the picture. Can that be right?</h2>
            <button className="button plain" onClick={() => setReply('no')}>No, it can't</button>
            <button className="button plain" onClick={() => setReply('yes')}>Yes, I think so</button>
            {kind !== 'shown' && <button className="link" onClick={() => setAttempt(null)}>Change my answer</button>}
          </div>
        )}
        {!asking && (
          <div className="clash">
            <h2 ref={outcome} tabIndex={-1}>{kind === 'right' ? 'Why the old rule cannot be right' : reply === 'no' ? 'You spotted it' : 'Look again'}</h2>
            <p><Maths>{attempt.claim}</Maths></p>
            <p><strong><Maths>{attempt.because}</Maths></strong> {kind === 'other' && yours
              ? <>Your rule gives <Maths>{topic.answerText(breaker.theirs.answer, breaker.problem)}</Maths> here, and that cannot be right either.</>
              : 'So the rule cannot be right, even though it feels right.'}</p>
            <button className="button" onClick={() => setStage('method')}>Show me what works</button>
          </div>
        )}
      </>
    );
  }

  if (stage === 'method') {
    return (
      <>
        <StepHeading>Where the two methods part</StepHeading>
        <p className="sum"><Maths>{topic.text(breaker.problem)}</Maths></p>
        <div className="split">
          <div><h2>Your rule</h2><Working worked={breaker.theirs} markTurn wrong /></div>
          <div><h2>A method that always works</h2><Working worked={breaker.right} /><p>{topic.correct.says}</p></div>
        </div>
        <button className="button" onClick={() => setStage('recheck')}>Try {fresh.length} new questions</button>
      </>
    );
  }

  if (stage === 'recheck') {
    const p = fresh[again.length];
    return (
      <>
        <StepHeading key={again.length}>New question {again.length + 1} of {fresh.length}</StepHeading>
        <p>{topic.ask}</p>
        <AnswerBox key={topic.text(p)} topic={topic} problem={p} focus submit="Next" onAnswer={a => {
          const all = [...again, { problem: p, answer: a }];
          setAgain(all);
          if (all.length === fresh.length) setStage('end');
        }} />
      </>
    );
  }

  const right = again.filter(r => sameAnswer(r.answer, applyRule(topic, CORRECT, r.problem)!.answer)).length;
  const still = again.filter(r => fitOf(topic, ruleId, r) === 'match').length;
  return (
    <>
      <StepHeading>{right === again.length ? 'All right this time' : still ? 'The old rule is still there' : 'Getting there'}</StepHeading>
      <p>
        {right === again.length
          ? 'Your old rule would have got every one of these wrong. Try again in a few days to see if it has stayed away.'
          : still ? `${still} of ${again.length} answers still follow the old rule. That is normal, because old rules are stubborn. Look at the method once more, or work through one with someone.`
            : `You got ${right} of ${again.length} right, and none of the others came from the old rule. Check your working for slips.`}
      </p>
      <EvidenceList topic={topic} ruleId={still ? ruleId : undefined} seen={again} />
      <div className="row">
        {right < again.length && <button className="button" onClick={() => { setTried([...tried, ...again.map(r => r.problem)]); setAgain([]); setStage('method'); }}>See the method again</button>}
        <button className={`button${right < again.length ? ' plain' : ''}`} onClick={onRestart}>Choose another topic</button>
      </div>
    </>
  );
}

/** What to say when no misrule was named. */
export function NoRule({ topic, verdict, seen, onRestart, intro }: { topic: AnyTopic; verdict: Verdict; seen: Response[]; onRestart: () => void; intro?: React.ReactNode }) {
  const allRight = seen.every(r => sameAnswer(r.answer, applyRule(topic, CORRECT, r.problem)!.answer));
  const close = verdict.leading.filter(l => l.p >= 0.15).slice(0, 2);
  return (
    <>
      {intro}
      <StepHeading>{verdict.kind === 'secure' ? 'Your method works' : 'I cannot tell yet'}</StepHeading>
      {verdict.kind === 'secure'
        ? <p>{allRight ? 'Every answer is right, including questions chosen to catch each faulty rule.' : 'Nearly every answer is right, and too few of the others match any one rule to call it a pattern. They are probably slips.'}</p>
        : (
          <>
            <p>Your answers do not follow any one rule closely enough to name it. That could mean slips, a mix of methods, or a rule this app has not met. Guessing would not help you.</p>
            {close.length > 0 && <p>Closest so far: {close.map(l => findRule(topic, l.id).name.toLowerCase()).join(', or ')}.</p>}
            <p>The best next step is to show someone your working on one of these.</p>
          </>
        )}
      <EvidenceList topic={topic} seen={seen} />
      <button className="button" onClick={onRestart}>Choose another topic</button>
    </>
  );
}
