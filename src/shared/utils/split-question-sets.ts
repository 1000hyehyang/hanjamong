const SET_SIZE = 10;
const QUESTION_SET_MIN_COUNT = SET_SIZE * 2 + 1;

export function shouldUseQuestionSets(questionCount: number): boolean {
  return questionCount >= QUESTION_SET_MIN_COUNT;
}

export function splitQuestionSets<T>(items: readonly T[]): T[][] {
  if (!shouldUseQuestionSets(items.length)) {
    return items.length ? [items.slice()] : [];
  }

  // Keep the final short group with the preceding set.
  const sets: T[][] = [];
  let start = 0;
  while (items.length - start >= 2 * SET_SIZE) {
    sets.push(items.slice(start, start + SET_SIZE));
    start += SET_SIZE;
  }
  sets.push(items.slice(start));
  return sets;
}
