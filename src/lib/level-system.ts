// src/lib/level-system.ts

// Calculates the EXP needed to reach the next level from the current one.
// The formula is: nextLevelExp = currentLevel * 500
export const getExpForNextLevel = (level: number): number => {
  return level * 500;
};

// Calculates the total EXP required to have reached a certain level.
// The formula is a sum of an arithmetic series: totalExp = 500 * (level * (level - 1) / 2)
export const getTotalExpForLevel = (level: number): number => {
  if (level <= 1) return 0;
  // Corrected formula for arithmetic series sum.
  return (250 * (level - 1) * level);
};

// Calculates a user's current level based on their total EXP.
export const calculateLevel = (exp: number): number => {
  if (exp < 0) return 1;
  // This formula is derived from solving the quadratic equation for 'level' from getTotalExpForLevel.
  // totalExp = 250 * (level^2 - level)
  // level^2 - level - (totalExp / 250) = 0
  // Using the quadratic formula: level = (1 + sqrt(1 + 4 * totalExp / 250)) / 2
  const level = Math.floor(0.5 * (1 + Math.sqrt(1 + exp / 62.5)));
  return Math.max(1, level);
};

// Calculates the user's progress towards the next level.
export const getLevelProgress = (exp: number): { currentLevelExp: number, expForNext: number, progressPercentage: number } => {
  const level = calculateLevel(exp);
  const totalExpForCurrentLevel = getTotalExpForLevel(level);
  const currentLevelExp = exp - totalExpForCurrentLevel;
  const expForNext = getExpForNextLevel(level);
  const progressPercentage = (currentLevelExp / expForNext) * 100;
  
  return { currentLevelExp, expForNext, progressPercentage };
};
