import { REGION_TO_SUBJECT, type Subject } from "@/types/game";

export const ENABLED_LEARNING_SUBJECTS: ReadonlySet<Subject> = new Set([
  "RC",
  "CIIW",
]);

export const ENABLED_TOURNAMENT_SECTIONS = [
  "Reading Comprehension",
  "Creative Writing",
] as const;

export function isLearningSubjectEnabled(subject: Subject | null | undefined) {
  return Boolean(subject && ENABLED_LEARNING_SUBJECTS.has(subject));
}

export function isQuestRegionEnabled(region: string) {
  return isLearningSubjectEnabled(REGION_TO_SUBJECT[region]);
}

export function isTournamentSectionEnabled(section: string) {
  return ENABLED_TOURNAMENT_SECTIONS.includes(
    section as (typeof ENABLED_TOURNAMENT_SECTIONS)[number]
  );
}
