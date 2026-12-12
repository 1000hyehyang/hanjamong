import test from "node:test";
import assert from "node:assert/strict";
import {
  antonymItems, confusingHanjaGroups, getAllHanja, getHanjaByCharacter,
  getHanjaByGrade, grades, homophoneItems, synonymItems,
} from "../src/data";
import { allQuestions, getAvailableQuestionGrades, getAvailableQuestionTypes, getQuestionsByGrade } from "../src/data/quiz";
import words from "../src/data/words/hanja-words.json";
import { QUESTION_TYPE_ORDER } from "../src/shared/types/quiz";
import { createHanjaMatcher } from "../src/shared/utils/matches-hanja-search";
import { parseQuestionDisplay, renderHighlightedText } from "../src/shared/utils/parse-question-display";
import { shuffleQuestionChoices } from "../src/shared/utils/shuffle-question-choices";
import { splitQuestionSets } from "../src/shared/utils/split-question-sets";

function unique(items: unknown[]) {
  assert.equal(new Set(items).size, items.length);
}

test("급수별 배정 수, ID, 자형, 훈음과 메타데이터", () => {
  const entries = getAllHanja();
  assert.equal(entries.length, 1800);
  unique(entries.map((h) => h.id));
  unique(entries.map((h) => h.character.normalize("NFKC")));
  for (const { grade, hanjaCount } of grades) {
    const items = getHanjaByGrade(grade);
    assert.equal(items.length, hanjaCount);
    for (const h of items) {
      assert.equal(h.grade, grade);
      assert.equal(h.character.normalize("NFKC"), h.normalizedCharacter);
      assert.ok(h.radical && h.formation && h.strokeCount && h.strokeCount > 0, h.id);
      assert.ok(h.meanings.length && h.meanings.every(m => m.meaning.trim() && m.reading.trim()), h.id);
    }
  }
});

test("공식 배정표의 이체자와 호환 문자로 검색", () => {
  for (const [query, char] of [["强","強"], ["車","車"], ["諾","諾"], ["락","諾"], ["낙","諾"]]) {
    assert.ok(createHanjaMatcher(query)(getHanjaByCharacter(char)));
  }
  for (const entry of getAllHanja()) {
    for (const form of [entry.character, ...(entry.variants ?? [])]) {
      assert.equal(getHanjaByCharacter(form), entry);
      assert.ok(createHanjaMatcher(form)(entry));
    }
  }
});

test("개념 학습의 구성 한자와 훈음이 연결된다", () => {
  for (const items of [synonymItems, antonymItems]) {
    unique(items.map(i => i.id));
    for (const item of items) {
      assert.equal(item.characters.map(c => c.hanja).join(""), item.word);
      for (const c of item.characters) {
        assert.ok(getHanjaByCharacter(c.hanja)?.meanings.some(m => m.reading === c.sound), item.word);
      }
    }
  }
  for (const group of confusingHanjaGroups) {
    unique(group.characters);
    assert.ok(group.characters.every(c => getHanjaByCharacter(c)));
  }
  for (const group of homophoneItems) {
    assert.ok(group.entries.length > 1);
    for (const entry of group.entries) {
      assert.equal(entry.hanjaComposition.join(""), entry.word);
      assert.ok(entry.definition.trim() && entry.hanjaComposition.every(c => getHanjaByCharacter(c)));
    }
  }
});

const compact = (s: string) => s.normalize("NFKC").replace(/<[^<>]*>|[\s‘’'“”"·]/gu, "");

test("문항 중복, 정답, 보기, 단어 참조와 섞기", () => {
  unique(allQuestions.map(q => q.id));
  unique(words.map(w => w.id));
  const wordMap = new Map(words.map(w => [w.id, w]));
  const seen = new Map<string, string>();
  for (const q of allQuestions) {
    const answer = q.choices[q.answerIndex];
    assert.equal(q.choices.length, 5, q.id);
    unique(q.choices.map(compact));
    assert.ok(answer && q.question.trim() && q.choices.every(c => c.trim()), q.id);
    assert.ok(QUESTION_TYPE_ORDER.includes(q.type), q.id);
    const signature = JSON.stringify([compact(q.question), q.choices.map(compact).sort()]);
    assert.ok(!seen.has(signature), q.id + " / " + seen.get(signature));
    seen.set(signature, q.id);
    const explanation = q.explanation?.match(/^정답은 '(.+?)'/)?.[1];
    assert.ok(explanation === answer || explanation === answer.replace(/^[㉠-㉭]\s*/u, ""), q.id);
    const shuffled = shuffleQuestionChoices(q);
    assert.equal(shuffled.choices[shuffled.answerIndex], answer, q.id);
    if (!q.choiceAnnotations) continue;
    assert.equal(q.choiceAnnotations.length, 5, q.id);
    for (const [index, note] of q.choiceAnnotations.entries()) {
      const reading = note.wordId ? wordMap.get(note.wordId)?.reading : note.reading;
      assert.ok(reading?.trim(), q.id);
      const pos = shuffled.choices.indexOf(q.choices[index]);
      assert.equal(shuffled.choiceAnnotations?.[pos]?.reading, reading, q.id);
      if (q.choices[index] === "復活") assert.equal(reading, "부활");
    }
  }
});

test("독해 강조 처리에서 지문과 빈칸 뒤 어미가 보존된다", () => {
  for (const q of allQuestions) {
    const parts = parseQuestionDisplay(q);
    if (q.type === "reading_comp") assert.ok(parts.instruction && parts.passage, q.id);
    const text = parts.passage ?? parts.content ?? "";
    const result = renderHighlightedText(text, parts.highlightOptions);
    assert.equal(result.map(v => typeof v === "string" ? v : v.text).join(""), text.replace(/[⟦⟧]/gu, ""), q.id);
  }
});

test("조자 방식, 부수, 획수, 한자 음 문항에 단일 정답이 있다", () => {
  for (const q of allQuestions) {
    const [prompt, target] = q.question.split("\n");
    const entry = getHanjaByCharacter(target ?? "");
    let answers: string[];
    if (prompt.includes("조자(造字)")) {
      assert.ok(entry?.formation);
      answers = q.choices.filter(c => getHanjaByCharacter(c)?.formation === entry.formation);
    } else if (prompt.startsWith("다음 한자(漢字)의 부수")) {
      answers = q.choices.filter(c => c === entry?.radical);
    } else if (prompt.startsWith("다음 한자(漢字)의 획수")) {
      answers = q.choices.filter(c => Number(c) === entry?.strokeCount);
    } else if (prompt.startsWith("다음 한자(漢字)의 음")) {
      answers = q.choices.filter(c => entry?.meanings.some(m => m.reading === c));
    } else continue;
    assert.deepEqual(answers, [q.choices[q.answerIndex]], q.id);
  }
});

test("문항이 있는 유형만 표시하고 문제집을 나눌 때 누락하지 않는다", () => {
  const available = getAvailableQuestionGrades();
  const listed = available.flatMap(getQuestionsByGrade);
  unique(listed.map(q => q.id));
  assert.deepEqual(new Set(listed), new Set(allQuestions));
  for (const grade of available) {
    const questions = getQuestionsByGrade(grade);
    const types = getAvailableQuestionTypes(grade);
    assert.deepEqual(new Set(types), new Set(questions.map(q => q.type)));
    for (const type of types) {
      const pool = questions.filter(q => q.type === type);
      assert.deepEqual(splitQuestionSets(pool).flat(), pool);
    }
  }
});


test("문제집 분할 경계에서 마지막 짧은 묶음을 합친다", () => {
  for (const [count, sizes] of [[0, []], [20, [20]], [21, [10, 11]], [29, [10, 19]], [30, [10, 10, 10]]] as const) {
    const questions = allQuestions.slice(0, count);
    const sets = splitQuestionSets(questions);
    assert.deepEqual(sets.map(set => set.length), sizes);
    assert.deepEqual(sets.flat(), questions);
  }
});
