import { normalizeHanjaCharacter } from "../shared/utils/normalize-hanja";
import type { ConfusingHanjaGroup, HomophoneItem, SynonymItem } from "../shared/types/concepts";
import type { HanjaEntry, GradeInfo } from "../shared/types/hanja";
import confusingHanjaGroupsData from "./concepts/confusing-hanja.json";
import homophoneItemsData from "./concepts/homophones.json";
import antonymItemsData from "./concepts/antonyms.json";
import synonymItemsData from "./concepts/synonyms.json";
import gradesData from "./hanja/grades.json";
import hanja9 from "./hanja/hanja-9.json";
import hanja8 from "./hanja/hanja-8.json";
import hanja7 from "./hanja/hanja-7.json";
import hanja6 from "./hanja/hanja-6.json";
import hanja5 from "./hanja/hanja-5.json";
import hanja4 from "./hanja/hanja-4.json";
import hanja3 from "./hanja/hanja-3.json";
import conceptHanjaData from "./hanja/concept-hanja.json";

export const grades = gradesData as GradeInfo[];
export const confusingHanjaGroups = confusingHanjaGroupsData as ConfusingHanjaGroup[];
export const synonymItems = synonymItemsData as SynonymItem[];
export const antonymItems = antonymItemsData as SynonymItem[];
export const homophoneItems = homophoneItemsData as HomophoneItem[];
const conceptHanja = conceptHanjaData as HanjaEntry[];

const hanjaByGrade: Record<number, HanjaEntry[]> = {
  9: hanja9 as HanjaEntry[],
  8: hanja8 as HanjaEntry[],
  7: hanja7 as HanjaEntry[],
  6: hanja6 as HanjaEntry[],
  5: hanja5 as HanjaEntry[],
  4: hanja4 as HanjaEntry[],
  3: hanja3 as HanjaEntry[],
};

export function getHanjaByGrade(grade: number): HanjaEntry[] {
  return hanjaByGrade[grade] ?? [];
}

const allHanja = grades.flatMap(({ grade }) => getHanjaByGrade(grade));
const byId = new Map([...allHanja, ...conceptHanja].map((entry) => [entry.id, entry]));

export function getAllHanja(): HanjaEntry[] {
  return allHanja;
}

export function getHanjaById(id: string): HanjaEntry | undefined {
  return byId.get(id);
}

const hanjaByCharacter = new Map<string, HanjaEntry>();

for (const entry of [...allHanja, ...conceptHanja]) {
  hanjaByCharacter.set(entry.normalizedCharacter, entry);
  for (const variant of entry.variants ?? []) {
    hanjaByCharacter.set(normalizeHanjaCharacter(variant), entry);
  }
}

export function getHanjaByCharacter(character: string): HanjaEntry | undefined {
  return hanjaByCharacter.get(normalizeHanjaCharacter(character));
}

export function getGradeInfo(grade: number): GradeInfo | undefined {
  return grades.find((info) => info.grade === grade);
}
