import gradeGroups from "./quiz-groups.json";
import { QUESTION_TYPE_ORDER, type QuizQuestion } from "../shared/types/quiz";
import questions3 from "./questions/questions-3.json";
import questions4 from "./questions/questions-4.json";
import questions5 from "./questions/questions-5.json";
import questions6 from "./questions/questions-6.json";
import questions7 from "./questions/questions-7.json";
import questions8 from "./questions/questions-8.json";
import questions9 from "./questions/questions-9.json";

export const allQuestions = [
  ...questions3, ...questions4, ...questions5, ...questions6, ...questions7, ...questions8, ...questions9,
] as QuizQuestion[];

// Each grade in a combined set resolves to the same list, including direct links.
const groups = gradeGroups.map((grades) => ({
  grades,
  badge: grades.length === 1 ? String(grades[0]) : `${grades[0]}~${grades.at(-1)}`,
  questions: allQuestions.filter((question) => grades.includes(question.grade)),
}));

const groupByGrade = new Map(
  groups.flatMap((group) => group.grades.map((grade) => [grade, group] as const)),
);

export function getQuestionsByGrade(grade: number): QuizQuestion[] {
  return groupByGrade.get(grade)?.questions ?? [];
}

export function getAvailableQuestionGrades(): number[] {
  return groups.filter((group) => group.questions.length > 0).map((group) => group.grades[0]);
}

export function getQuestionsByType(
  type: QuizQuestion["type"],
  grade?: number,
): QuizQuestion[] {
  const pool = grade !== undefined ? getQuestionsByGrade(grade) : allQuestions;
  return pool.filter((question) => question.type === type);
}

export function getQuestionsByIds(ids: string[]): QuizQuestion[] {
  const idSet = new Set(ids);
  return allQuestions.filter((question) => idSet.has(question.id));
}

export function getAvailableQuestionTypes(grade?: number): QuizQuestion["type"][] {
  const pool = grade !== undefined ? getQuestionsByGrade(grade) : allQuestions;
  const types = new Set(pool.map((question) => question.type));
  return QUESTION_TYPE_ORDER.filter((type) => types.has(type));
}

export function getQuestionGradeLabel(grade: number): string {
  return `${getQuestionGradeBadgeLabel(grade)}급`;
}

export function getQuestionGradeBadgeLabel(grade: number): string {
  return groupByGrade.get(grade)?.badge ?? String(grade);
}
