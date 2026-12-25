import { ALL_TOPICS, type TopicId } from '../engine';

export function TopicPicker({ value, onChange, label = 'Topic' }: { value: TopicId; onChange: (id: TopicId) => void; label?: string }) {
  return (
    <fieldset className="topics">
      <legend>{label}</legend>
      {ALL_TOPICS.map(t => (
        <label key={t.id} className={t.id === value ? 'on' : ''}>
          <input type="radio" name="topic" checked={t.id === value} onChange={() => onChange(t.id)} />
          {t.title}
        </label>
      ))}
    </fieldset>
  );
}

export const isTopic = (s: string | null): s is TopicId => ALL_TOPICS.some(t => t.id === s);
