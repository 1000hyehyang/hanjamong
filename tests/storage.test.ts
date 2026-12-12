import assert from "node:assert/strict";
import test from "node:test";
import {
  addWrongQuestion, loadAppStorage, parseStorage, removeWrongQuestion,
  saveAppStorage, toggleHanjaBookmark, updateConceptProgress, updateLearnProgress,
} from "../src/shared/storage/app-storage";
import { DEFAULT_STORAGE, STORAGE_KEY, type AppStorage } from "../src/shared/types/storage";
import { getQuestionsByIds } from "../src/data/quiz";

const sample: AppStorage = {
  version: 1,
  bookmarks: { hanja: ["g9-001"] },
  learnProgress: { "9": 2 },
  conceptProgress: { synonyms: 21 },
  wrongQuestions: ["q-3-001"],
};

test("기기 저장소에서 학습 기록을 읽고 저장 실패 시 원본을 유지한다", () => {
  const data = new Map([[STORAGE_KEY, JSON.stringify(sample)], ["hanjamong:sound-settings", "mute"]]);
  const localStorage = {
    getItem: (key: string) => data.get(key),
    setItem: (key: string, v: string) => data.set(key, v),
  };
  Object.defineProperty(globalThis, "window", { value: { localStorage }, configurable: true });
  try {
    assert.deepEqual(loadAppStorage(), sample);
    assert.equal(data.get("hanjamong:sound-settings"), "mute");
    assert.equal(data.size, 2);
    for (const unreadable of ["{", '{"version":2}']) {
      data.set(STORAGE_KEY, unreadable);
      assert.equal(saveAppStorage(DEFAULT_STORAGE), false);
      assert.equal(data.get(STORAGE_KEY), unreadable);
    }
    data.set(STORAGE_KEY, JSON.stringify(sample));
    localStorage.setItem = () => { throw new Error("quota"); };
    assert.equal(saveAppStorage(DEFAULT_STORAGE), false);
    assert.deepEqual(loadAppStorage(), sample);
  } finally {
    Reflect.deleteProperty(globalThis, "window");
  }
});

test("오답 복습은 현재 문항만 한 번씩 보여 주고 정답 시 제거한다", () => {
  const [id] = sample.wrongQuestions;
  const storage = parseStorage(JSON.stringify({
    ...sample,
    wrongQuestions: [id, id, "missing-question"],
  }));
  assert.deepEqual(getQuestionsByIds(storage.wrongQuestions).map(q => q.id), [id]);
  assert.equal(addWrongQuestion(storage, id), storage);
  assert.deepEqual(getQuestionsByIds(removeWrongQuestion(storage, id).wrongQuestions), []);
});

test("학습 위치와 별표를 변경해도 오답 기록은 유지된다", () => {
  let current = toggleHanjaBookmark(sample, "g9-002");
  current = updateLearnProgress(current, 9, 5);
  current = updateConceptProgress(current, "synonyms", 10);
  assert.deepEqual(current.bookmarks.hanja, ["g9-001", "g9-002"]);
  assert.deepEqual(current.learnProgress, { "9": 5 });
  assert.deepEqual(current.conceptProgress, { synonyms: 10 });
  assert.deepEqual(current.wrongQuestions, sample.wrongQuestions);
  assert.deepEqual(parseStorage(JSON.stringify(current)), current);
});
