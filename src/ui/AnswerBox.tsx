import { useEffect, useId, useRef, useState } from 'react';
import type { Answer, AnyTopic, Problem } from '../engine';
import { Maths } from './Maths';

interface Props {
  topic: AnyTopic;
  problem: Problem;
  onAnswer: (a: Answer) => void;
  /** Button text. Leave out to hear about every readable answer as it is typed. */
  submit?: string;
  start?: string;
  /** The choice to show as pressed, for questions answered by tapping. */
  chosen?: string;
  focus?: boolean;
}

/** Shows a question and collects an answer in the shape that suits the topic. Mount with a new key per question. */
export function AnswerBox({ topic, problem, onAnswer, submit, start = '', chosen, focus }: Props) {
  const [first, second] = topic.id === 'fractions' ? start.split('/') : [start, ''];
  const [value, setValue] = useState(first ?? '');
  const [bottom, setBottom] = useState(second ?? '');
  const [error, setError] = useState('');
  const id = useId();
  const main = useRef<HTMLInputElement>(null);
  const lower = useRef<HTMLInputElement>(null);
  const choice = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (focus) (main.current ?? choice.current)?.focus({ preventScroll: true }); }, [focus]);

  const text = (v: string, b: string) => (topic.id === 'fractions' ? `${v}/${b}` : v);
  const change = (v: string, b: string) => {
    setValue(v); setBottom(b); setError('');
    if (!submit) { const a = topic.parse(text(v, b), problem); if (a) onAnswer(a); }
  };
  const send = () => {
    const a = topic.parse(text(value, bottom), problem);
    if (a) return onAnswer(a);
    setError(topic.id === 'fractions' ? 'Fill in both boxes. For a whole number, put 1 underneath. For 1 and 1/4, type 1 1 on top and 4 underneath, or use 5/4.' : topic.id === 'equations' ? 'Type a number, such as 5, −2, 3/4 or 1.5.' : 'Type a whole number, such as 34.');
    main.current?.focus();
  };
  const flip = () => { change(/^[-−]/.test(value) ? value.slice(1) : `−${value}`, bottom); main.current?.focus(); };
  const enter = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && submit) { e.preventDefault(); send(); } };
  const asked = problem.topic === 'subtraction' ? `${problem.top} take away ${problem.bottom}` : topic.text(problem);
  const described = error ? `${id}-e` : undefined;

  if (problem.topic === 'decimals') {
    const say = (k: 'left' | 'right' | 'same') => onAnswer({ kind: 'pick', pick: k });
    return (
      <div className="question">
        <p className="sum" aria-hidden="true"><span>{problem.left}</span><span className="quiet">or</span><span>{problem.right}</span></p>
        <div className="choices" role="group" aria-label={topic.ask}>
          <button ref={choice} className="choice" aria-pressed={chosen ? chosen === 'left' : undefined} onClick={() => say('left')}>{problem.left} is bigger</button>
          <button className="choice" aria-pressed={chosen ? chosen === 'right' : undefined} onClick={() => say('right')}>{problem.right} is bigger</button>
          <button className="choice" aria-pressed={chosen ? chosen === 'same' : undefined} onClick={() => say('same')}>They are the same</button>
        </div>
      </div>
    );
  }

  const field = (label: string, mode: 'numeric' | 'text' = 'numeric', cls = '') => (
    <input ref={main} className={`write ${cls}`} aria-label={label} aria-invalid={!!error} aria-describedby={described} inputMode={mode} autoComplete="off" maxLength={9} value={value}
      onChange={e => change(e.target.value, bottom)} onKeyDown={enter} />
  );
  const sign = <button type="button" className="sign" onClick={flip} aria-label="Change between plus and minus">+/−</button>;

  return (
    <div className="question">
      {problem.topic === 'fractions' && (
        <div className="sum">
          <Maths>{`${topic.text(problem)} =`}</Maths>
          <span className="frac-input">
            <input ref={main} className="write" aria-label={`${asked} equals. Top number of your answer`} aria-invalid={!!error} aria-describedby={described} inputMode="numeric" autoComplete="off" maxLength={9} value={value}
              onChange={e => {
                const v = e.target.value;
                // A space is kept, so that 1 1/4 is read as one and a quarter and not as 11/4.
                const tidy = (s: string) => s.replace(/[^\d ]/g, '').replace(/^ +/, '').replace(/ +/g, ' ');
                if (v.includes('/')) { change(tidy(v.split('/')[0]), v.split('/')[1].replace(/\D/g, '') || bottom); lower.current?.focus(); } else change(tidy(v), bottom);
              }}
              onKeyDown={e => { if (e.key === 'Enter' && !bottom) { e.preventDefault(); lower.current?.focus(); } else enter(e); }} />
            <input ref={lower} className="write" aria-label="Bottom number of your answer" aria-invalid={!!error} aria-describedby={described} inputMode="numeric" autoComplete="off" maxLength={4} value={bottom}
              onChange={e => change(value, e.target.value.replace(/\D/g, ''))} onKeyDown={enter} />
          </span>
        </div>
      )}
      {problem.topic === 'subtraction' && (
        <div className="columns ask" style={{ '--n': String(problem.top).length } as React.CSSProperties}>
          <p className="sr">{problem.top} take away {problem.bottom}</p>
          <div aria-hidden="true" className="col-row"><i />{String(problem.top).split('').map((d, i) => <b key={i}>{d}</b>)}</div>
          <div aria-hidden="true" className="col-row"><i>−</i>{String(problem.bottom).padStart(String(problem.top).length, ' ').split('').map((d, i) => <b key={i}>{d}</b>)}</div>
          <div className="col-answer">{field(`${asked}. Your answer`)}</div>
        </div>
      )}
      {problem.topic === 'negatives' && <div className="sum"><span>{topic.text(problem)} =</span>{field(`${asked}. Your answer`)}{sign}</div>}
      {problem.topic === 'equations' && (
        <>
          <div className="sum"><span>{topic.text(problem)}</span></div>
          <div className="sum"><span>x =</span>{field(`${asked}. Value of x`, 'text')}{sign}</div>
        </>
      )}
      {error && <p className="error" id={`${id}-e`} role="alert">{error}</p>}
      {submit && <button className="button" onClick={send}>{submit}</button>}
    </div>
  );
}
