import { getHanjaByCharacter } from "../../data";
import type { HanjaEntry } from "../types/hanja";
import { normalizeHanjaCharacter } from "./normalize-hanja";

export function createHanjaMatcher(query: string) {
  const text = normalizeHanjaCharacter(query).toLowerCase();
  const character = getHanjaByCharacter(text)?.normalizedCharacter ?? text;

  return (entry: HanjaEntry | undefined, fallback = ""): boolean => {
    if (!text) return true;
    if (!entry) return normalizeHanjaCharacter(fallback) === character;
    return entry.normalizedCharacter === character || entry.meanings.some(
      ({ meaning, reading }) =>
        meaning.toLowerCase().includes(text) || reading.toLowerCase().includes(text),
    );
  };
}
