import { Cat } from '../types/Cat';

export function getEncounterCount(cat: Cat): number {
  const encounters = Object.values(cat.encounters ?? {});

  const hasFirstEncounter = encounters.some(
    (encounter) => encounter.createdAt === cat.createdAt
  );

  return encounters.length + (hasFirstEncounter ? 0 : 1);
}