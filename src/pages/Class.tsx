import { useMemo, useRef, useState } from 'react';
import { answerKeyTable, applyRule, CORRECT, findRule, getTopic, groupClass, readClass, sameAnswer, sampleClass, type AnyTopic, type Problem, type TopicId } from '../engine';
import { Maths } from '../ui/Maths';
import { TopicPicker } from '../ui/TopicPicker';

const letters = 'ABCDEFG';

export function ClassPage() {
  const [topicId, setTopicId] = useState<TopicId>('fractions');
  const [text, setText] = useState('');
  const [sample, setSample] = useState(false);
  const results = useRef<HTMLHeadingElement>(null);
  const topic = getTopic(topicId);
  const { sheet, rules } = useMemo(() => answerKeyTable(topic), [topic]);
  const result = useMemo(() => readClass(topic, text), [topic, text]);
  const groups = useMemo(() => groupClass(result.pupils), [result]);
  const print = (what: 'sheet' | 'key') => {
    document.body.dataset.print = what;
    const clear = () => { delete document.body.dataset.print; removeEventListener('afterprint', clear); };
    addEventListener('afterprint', clear);
    window.print();
  };
  const short = (p: Problem, i: number) => <span className="q-ref" title={topic.text(p)}>{i + 1}</span>;

  return (
    <>
      <div className="screen">
        <h1>Check a whole class</h1>
        <p className="lead">Everyone answers the same short worksheet. Paste in the answers and the class is sorted by the rule behind the mistakes, not by score.</p>
        <TopicPicker value={topicId} onChange={id => { setTopicId(id); if (sample) { setText(''); setSample(false); } }} />

        <h2>Print the worksheet</h2>
        <p>{sheet.length} questions, chosen so that each faulty rule leaves a different trail of answers.</p>
        <ol className="sheet-list">{sheet.map((p, i) => <li key={i} className="hand"><Maths>{topic.text(p)}</Maths></li>)}</ol>
        <div className="row">
          <button className="button" onClick={() => print('sheet')}>Print worksheet</button>
          <button className="button plain" onClick={() => print('key')}>Print marking key</button>
        </div>
        <details>
          <summary>See the marking key</summary>
          <p>With no computer to hand, look along a student's wrong answers for the column they match.</p>
          <Key topic={topic} sheet={sheet} rules={rules} />
        </details>

        <h2>Add the answers</h2>
        <p id="paste-help">One student on each line: a name, then {sheet.length} answers in order, with commas or tabs between them. Copying from a spreadsheet works.{topicId === 'decimals' && ' Write the bigger number, or “same”.'} Leave a gap for a blank.{topicId === 'fractions' && ' In a spreadsheet, format the cells as text first, or 1/2 may turn into a date.'}{topicId === 'decimals' && ' In a spreadsheet, format the cells as text first, or 0.50 will turn into 0.5. You can also write “left” or “right”.'}</p>
        <textarea aria-label="Class answers" aria-describedby="paste-help" spellCheck={false} rows={6} value={text} placeholder={sampleClass(topic).split('\n').slice(0, 2).join('\n')} onChange={e => { setText(e.target.value); setSample(false); }} />
        <div className="row">
          <button className="button plain" onClick={() => { setText(sampleClass(topic)); setSample(true); setTimeout(() => results.current?.focus(), 50); }}>Use a made-up class</button>
          {text && <button className="link" onClick={() => { setText(''); setSample(false); }}>Clear</button>}
        </div>
        <p className="hint">Names and answers stay in this browser. Nothing is uploaded or saved.</p>
        {result.problems.length > 0 && <ul className="error" role="alert">{result.problems.map((p, i) => <li key={i}>{p}</li>)}</ul>}

        {result.pupils.length > 0 && (
          <section aria-label="Results">
            <h2 ref={results} tabIndex={-1}>{sample ? 'Groups in this made-up class' : 'Groups in your class'}</h2>
            <p>Each group shares a pattern in today's answers. Patterns come and go, so ask one student in the group to talk through a question before you plan around it.</p>
            {sample && <p className="made-up">These students and answers were made up by the app to show how the page works.</p>}
            {groups.map(g => {
              const rule = g.ruleId ? findRule(topic, g.ruleId) : null;
              return (
                <article key={g.ruleId ?? g.kind} className="group">
                  <h3>{rule ? rule.name : g.kind === 'secure' ? 'Method looks secure' : 'No single rule found'} <span className="count">{g.pupils.length} {g.pupils.length === 1 ? 'student' : 'students'}</span></h3>
                  <p className="names">{g.pupils.map(p => p.name).join(', ')}</p>
                  {rule && <blockquote>{rule.says}</blockquote>}
                  <p>{rule ? <><strong>What to teach.</strong> {rule.teach}</> : g.kind === 'secure' ? 'Ready to move on. Any wrong answers look like slips.' : 'Ask each of these students to talk through one question. Their mistakes may be slips, a mix of methods, or a rule that is not on the list. Students who left most questions blank are here too.'}</p>
                </article>
              );
            })}

            <h2>Every answer</h2>
            <p>Highlighted answers are wrong in the way the student's rule predicts. Red answers are wrong in some other way.</p>
            <div className="scroll" tabIndex={0} role="region" aria-label="Table of every answer">
              <table className="grid">
                <thead><tr><th scope="col">Student</th>{sheet.map((p, i) => <th scope="col" key={i}>{short(p, i)}<span className="sr">{topic.text(p)}</span></th>)}</tr></thead>
                <tbody>
                  {groups.flatMap(g => g.pupils).map((p, i) => (
                    <tr key={i}><th scope="row">{p.name}</th>{p.cells.map((c, j) => (
                      <td key={j} className={c.state}>{c.state === 'blank' ? <span className="quiet">blank</span> : <Maths>{c.raw.replace(/-/g, '−')}</Maths>}{(c.state === 'match' || c.state === 'other') && <span className="sr">{c.state === 'match' ? ' matches the rule' : ' wrong another way'}</span>}</td>
                    ))}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <div className="print print-sheet" aria-hidden="true">
        <h1>{topic.title}</h1>
        <p className="print-fields">Name <i /> Date <i /></p>
        <p>{topicId === 'decimals' ? 'Write the bigger number each time. If they are the same, write “same”.' : `${topic.ask} Show your working.`}</p>
        <ol className={topicId}>{sheet.map((p, i) => <li key={i}><span><Maths>{topicId === 'fractions' || topicId === 'negatives' ? `${topic.text(p)} =` : topic.text(p)}</Maths></span></li>)}</ol>
      </div>
      <div className="print print-key" aria-hidden="true">
        <h1>{topic.title}: marking key</h1>
        <p>Look along a student's wrong answers for the column they match. Three or more matches is good evidence. One is not.{topicId === 'fractions' && ' Equal fractions count as the same answer, so 2/3 matches 4/6.'}</p>
        <Key topic={topic} sheet={sheet} rules={rules} />
      </div>
    </>
  );
}

function Key({ topic, sheet, rules }: { topic: AnyTopic; sheet: Problem[]; rules: ReturnType<typeof answerKeyTable>['rules'] }) {
  const tell = (p: Problem, id: string) => {
    const a = applyRule(topic, id, p)!.answer;
    return a.kind === 'num' ? a.shown : a.pick === 'same' ? 'same' : p.topic === 'decimals' ? p[a.pick] : '';
  };
  return (
    <>
      <div className="scroll" tabIndex={0} role="region" aria-label="Marking key">
        <table className="grid">
          <thead><tr><th scope="col">Question</th><th scope="col">Right</th>{rules.slice(1).map((r, i) => <th scope="col" key={r.id}>{letters[i]}</th>)}</tr></thead>
          <tbody>
            {sheet.map((p, i) => (
              <tr key={i}><th scope="row"><Maths>{`${i + 1}.  ${topic.text(p)}`}</Maths></th>
                {rules.map(r => {
                  const same = r.id !== CORRECT && sameAnswer(applyRule(topic, r.id, p)!.answer, applyRule(topic, CORRECT, p)!.answer);
                  return <td key={r.id} className={r.id === CORRECT ? 'right' : same ? 'faint' : 'match'}><Maths>{tell(p, r.id)}</Maths></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ol className="key-names" type="A">{rules.slice(1).map(r => <li key={r.id}>{r.name}</li>)}</ol>
    </>
  );
}
