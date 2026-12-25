import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import type { ColumnWork, Worked } from '../engine';

/** Draws text with `n/d` as stacked fractions. Screen readers still get "n/d". */
export function Maths({ children }: { children: string }) {
  const parts = children.split(/(\d+\/\d+)/);
  return (
    <>
      {parts.map((p, i) => {
        const m = /^(\d+)\/(\d+)$/.exec(p);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        return (
          <span className="frac" key={i}>
            <span className="sr">{p}</span>
            <span aria-hidden="true" className="frac-top">{m[1]}</span>
            <span aria-hidden="true" className="frac-bottom">{m[2]}</span>
          </span>
        );
      })}
    </>
  );
}

/** A subtraction in columns, one digit to a square. */
export function Columns({ work, wrong }: { work: ColumnWork; wrong?: boolean }) {
  const said = `${work.top.join('')} take away ${work.bottom.join('')} gives ${work.result.join('') || '0'}`;
  return (
    <div className="columns" role="img" aria-label={said}>
      <div className="col-row small"><i />{work.changed.map((c, i) => <b key={i}>{c}</b>)}</div>
      <div className="col-row"><i />{work.top.map((d, i) => <b key={i} className={work.changed[i] ? 'struck' : ''}>{d}</b>)}</div>
      <div className="col-row"><i>−</i>{work.bottom.map((d, i) => <b key={i}>{d}</b>)}</div>
      <div className={`col-row result${wrong ? ' wrong' : ''}`}><i />{work.result.map((d, i) => <b key={i}>{d}</b>)}</div>
    </div>
  );
}

/** Handwritten working. `markTurn` puts a red pen note where the method goes off course. */
export function Working({ worked, markTurn, wrong }: { worked: Worked; markTurn?: boolean; wrong?: boolean }) {
  return (
    <div className="working">
      {worked.column && <Columns work={worked.column} wrong={wrong} />}
      <ol className="lines">
        {worked.lines.map((l, i) => (
          <li key={i} className={markTurn && i === worked.turn ? 'turn' : ''}>
            <span><Maths>{l}</Maths></span>
            {markTurn && i === worked.turn && <em>It goes wrong here</em>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A heading that takes focus when a new step appears, so keyboard and screen reader users follow along. */
export function StepHeading({ children, first }: { children: ReactNode; first?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (first) return;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: 'nearest' });
  }, [first]);
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>;
}
