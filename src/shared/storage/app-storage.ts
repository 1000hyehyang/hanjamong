import {
  DEFAULT_STORAGE,
  STORAGE_KEY,
  type AppStorage,
} from "../types/storage";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function parseStorage(raw: string): AppStorage {
  const parsed: unknown = JSON.parse(raw);

  if (!isRecord(parsed) || parsed.version !== 1) {
    return { ...DEFAULT_STORAGE };
  }

  const bookmarks = isRecord(parsed.bookmarks) ? parsed.bookmarks : {};
  const conceptProgress = isRecord(parsed.conceptProgress) ? parsed.conceptProgress : {};
  const learnProgress = isRecord(parsed.learnProgress) ? parsed.learnProgress : {};

  const normalizedLearnProgress: Record<string, number> = {};
  for (const [key, value] of Object.entries(learnProgress)) {
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      normalizedLearnProgress[key] = value;
    }
  }

  const normalizedConceptProgress: Record<string, number> = {};
  for (const [key, value] of Object.entries(conceptProgress)) {
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      normalizedConceptProgress[key] = value;
    }
  }

  return {
    version: 1,
    bookmarks: {
      hanja: isStringArray(bookmarks.hanja) ? bookmarks.hanja : [],
    },
    conceptProgress: normalizedConceptProgress,
    learnProgress: normalizedLearnProgress,
    wrongQuestions: isStringArray(parsed.wrongQuestions) ? [...new Set(parsed.wrongQuestions)] : [],
  };
}

export function loadAppStorage(): AppStorage {
  if (typeof window === "undefined") {
    return { ...DEFAULT_STORAGE };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_STORAGE };
    }
    return parseStorage(raw);
  } catch {
    return { ...DEFAULT_STORAGE };
  }
}

export function saveAppStorage(storage: AppStorage): boolean {
  if (typeof window === "undefined") return false;

  try {
    // Do not overwrite a newer version or corrupt record with default state.
    const previous = window.localStorage.getItem(STORAGE_KEY);
    if (previous !== null && JSON.parse(previous)?.version !== storage.version) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
    return true;
  } catch {
    return false;
  }
}

export function toggleHanjaBookmark(
  storage: AppStorage,
  hanjaId: string,
): AppStorage {
  const exists = storage.bookmarks.hanja.includes(hanjaId);
  const hanja = exists
    ? storage.bookmarks.hanja.filter((id) => id !== hanjaId)
    : [...storage.bookmarks.hanja, hanjaId];

  return {
    ...storage,
    bookmarks: {
      ...storage.bookmarks,
      hanja,
    },
  };
}

export function addWrongQuestion(
  storage: AppStorage,
  questionId: string,
): AppStorage {
  if (storage.wrongQuestions.includes(questionId)) {
    return storage;
  }

  return {
    ...storage,
    wrongQuestions: [...storage.wrongQuestions, questionId],
  };
}

export function removeWrongQuestion(
  storage: AppStorage,
  questionId: string,
): AppStorage {
  return {
    ...storage,
    wrongQuestions: storage.wrongQuestions.filter((id) => id !== questionId),
  };
}

export function updateLearnProgress(
  storage: AppStorage,
  grade: number,
  index: number,
): AppStorage {
  if (!Number.isInteger(grade) || grade <= 0 || !Number.isFinite(index)) {
    return storage;
  }

  const key = String(grade);
  const normalizedIndex = Math.max(0, Math.floor(index));
  if (storage.learnProgress[key] === normalizedIndex) {
    return storage;
  }

  return {
    ...storage,
    learnProgress: {
      ...storage.learnProgress,
      [key]: normalizedIndex,
    },
  };
}

export function updateConceptProgress(
  storage: AppStorage,
  conceptId: string,
  index: number,
): AppStorage {
  if (conceptId.trim() === "" || !Number.isFinite(index)) {
    return storage;
  }

  const normalizedIndex = Math.max(0, Math.floor(index));
  if (storage.conceptProgress[conceptId] === normalizedIndex) {
    return storage;
  }

  return {
    ...storage,
    conceptProgress: {
      ...storage.conceptProgress,
      [conceptId]: normalizedIndex,
    },
  };
}

export function clearAllWrongQuestions(storage: AppStorage): AppStorage {
  if (storage.wrongQuestions.length === 0) {
    return storage;
  }

  return {
    ...storage,
    wrongQuestions: [],
  };
}

export function clearAllHanjaBookmarks(storage: AppStorage): AppStorage {
  if (storage.bookmarks.hanja.length === 0) {
    return storage;
  }

  return {
    ...storage,
    bookmarks: {
      ...storage.bookmarks,
      hanja: [],
    },
  };
}
