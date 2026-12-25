import { decimals } from './topics/decimals';
import { equations } from './topics/equations';
import { fractions } from './topics/fractions';
import { negatives } from './topics/negatives';
import { subtraction } from './topics/subtraction';
import type { AnyTopic } from './model';
import type { TopicId } from './types';

export const ALL_TOPICS: AnyTopic[] = [fractions, subtraction, negatives, decimals, equations];
export function getTopic(id: TopicId): AnyTopic {
  return ALL_TOPICS.find(t => t.id === id)!;
}

export * from './types';
export * from './model';
export * from './lessons';
export * from './classroom';
export * from './random';
export * from './students';
export { answerKey, sameAnswer } from './answers';
export { inSameUnit } from './topics/decimals';
export { lhs, putBack } from './topics/equations';
