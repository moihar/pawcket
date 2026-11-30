
import { Cat } from '../types/Cat';
import { getEncounterCount } from './Encounters';

const XP_PER_ENCOUNTER = 10;

const FRIENDSHIP_LEVELS = [
  { level: 1, title: 'Stranger', xp: 0 },
  { level: 2, title: 'Acquaintance', xp: 10 },
  { level: 3, title: 'Familiar Face', xp: 30 },
  { level: 4, title: 'Friend', xp: 60 },
  { level: 5, title: 'Close Friend', xp: 100 },
  { level: 6, title: 'Best Friend', xp: 150 },
];

export function getFriendship(cat: Cat) {
  const xp = getEncounterCount(cat) * XP_PER_ENCOUNTER;

  let currentLevel = FRIENDSHIP_LEVELS[0];

  for (const level of FRIENDSHIP_LEVELS) {
    if (xp >= level.xp) {
      currentLevel = level;
    }
  }

  const nextLevel = FRIENDSHIP_LEVELS.find(
    (level) => level.level === currentLevel.level + 1
  );

  const progress = nextLevel
    ? (xp - currentLevel.xp) /
      (nextLevel.xp - currentLevel.xp)
    : 1;

  return {
    xp,
    level: currentLevel.level,
    title: currentLevel.title,
    nextLevel,
    progress,
  };
}
