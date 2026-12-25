import { useEffect, useId, useRef, useState, type RefObject } from 'react';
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

/**
 * An on-screen keyboard can cover half a phone. Whenever the space changes, scroll just far enough to show
 * the box being typed in and the button under it, with the question too if there is room.
 */
function useClearOfKeyboard(box: RefObject<HTMLDivElement | null>, focus?: boolean) {
  useEffect(() => {
    const view = window.visualViewport;
    const keep = () => {
      const at = document.activeElement;
      if (!view || !box.current || !(at instanceof HTMLInputElement) || !box.current.contains(at)) return;
      const low = view.offsetTop, high = low + view.height;
      const bottom = (box.current.querySelector('.button') ?? at).getBoundingClientRect().bottom + 8;
      const question = box.current.getBoundingClientRect().top;
      const top = bottom - question <= view.height ? question : at.getBoundingClientRect().top - 6;
      if (bottom > high) window.scrollBy(0, Math.min(bottom - high, top - low));
      else if (top < low) window.scrollBy(0, top - low);
    };
    const first = focus ? requestAnimationFrame(keep) : 0;
    view?.addEventListener('resize', keep);
    return () => { cancelAnimationFrame(first); view?.removeEventListener('resize', keep); };
  }, [box, focus]);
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
  const box = useRef<HTMLDivElement>(null);
  useClearOfKeyboard(box, focus);

  useEffect(() => { if (focus) (main.current ?? choice.current)?.focus({ preventScroll: true }); }, [focus]);

  const text = (v: string, b: string) => (topic.id === 'fractions' ? `${v}/${b}` : v);
  const change = (v: string, b: string) => {
    setValue(v); setBottom(b); setError('');
    if (!submit) { const a = topic.parse(text(v, b), problem); if (a) onAnswer(a); }
  };
  const send = () => {
    const a = topic.parse(text(value, bottom), problem);
    if (a) return onAnswer(a);
    setError(topic.id === 'fractions' ? 'Fill in both boxes. For a whole number, put 1 underneath. For 1 and 1/4, use 5/4.' : topic.id === 'equations' ? 'Type a number, such as 5, −2, 3/4 or 1.5.' : 'Type a whole number, such as 34.');
    main.current?.focus();
  };
  const flip = () => { change(/^[-−]/.test(value) ? value.slice(1) : `−${value}`, bottom); main.current?.focus(); };
  const slash = () => { if (!value.includes('/')) change(`${value}/`, bottom); main.current?.focus(); };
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

  const go = submit ? 'next' : 'done';
  const field = (label: string, mode: 'numeric' | 'decimal' = 'numeric') => (
    <input ref={main} className="write" enterKeyHint={go} aria-label={label} aria-invalid={!!error} aria-describedby={described} inputMode={mode} autoComplete="off" maxLength={9} value={value}
      onChange={e => change(e.target.value.replace(',', '.'), bottom)} onKeyDown={enter} />
  );
  // Number keyboards on phones have no minus sign or fraction line, so both are buttons. They must not take the focus, or the keyboard would close.
  const stay = (e: React.MouseEvent) => e.preventDefault();
  const sign = <button type="button" className="sign" onMouseDown={stay} onClick={flip} aria-label="Change between plus and minus">+/−</button>;

  return (
    <div className="question" ref={box}>
      {problem.topic === 'fractions' && (
        <div className="sum">
          <Maths>{`${topic.text(problem)} =`}</Maths>
          <span className="frac-input">
            <input ref={main} className="write" enterKeyHint="next" aria-label={`${asked} equals. Top number of your answer`} aria-invalid={!!error} aria-describedby={described} inputMode="numeric" autoComplete="off" maxLength={9} value={value}
              onChange={e => {
                const v = e.target.value;
                // A space is kept, so that 1 1/4 is read as one and a quarter and not as 11/4.
                const tidy = (s: string) => s.replace(/[^\d ]/g, '').replace(/^ +/, '').replace(/ +/g, ' ');
                if (v.includes('/')) { change(tidy(v.split('/')[0]), v.split('/')[1].replace(/\D/g, '') || bottom); lower.current?.focus(); } else change(tidy(v), bottom);
              }}
              onKeyDown={e => { if (e.key === 'Enter' && !bottom) { e.preventDefault(); lower.current?.focus(); } else enter(e); }} />
            <input ref={lower} className="write" enterKeyHint={go} aria-label="Bottom number of your answer" aria-invalid={!!error} aria-describedby={described} inputMode="numeric" autoComplete="off" maxLength={4} value={bottom}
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
          <div className="sum"><span>x =</span>{field(`${asked}. Value of x`, 'decimal')}{sign}<button type="button" className="sign over" onMouseDown={stay} onClick={slash} aria-label="Add a fraction line"><i aria-hidden="true" /></button></div>
        </>
      )}
      {error && <p className="error" id={`${id}-e`} role="alert">{error}</p>}
      {submit && <button className="button" onClick={send}>{submit}</button>}
    </div>
  );
}
