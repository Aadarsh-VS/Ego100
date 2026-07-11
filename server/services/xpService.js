// Leveling system: XP required to go from level N to N+1 is a flat Level × 100.
// Rank is derived from level, like a tier system (E -> S).

const RANK_THRESHOLDS = [
  { rank: 'E', minLevel: 1 },
  { rank: 'D', minLevel: 5 },
  { rank: 'C', minLevel: 10 },
  { rank: 'B', minLevel: 20 },
  { rank: 'A', minLevel: 35 },
  { rank: 'S', minLevel: 50 }
];

function xpNeededForLevel(level) {
  return level * 100;
}

function rankForLevel(level) {
  let current = RANK_THRESHOLDS[0].rank;
  for (const t of RANK_THRESHOLDS) {
    if (level >= t.minLevel) current = t.rank;
  }
  return current;
}

// Applies an XP gain, handling level-ups (possibly multiple) and rank changes.
// Returns the new { level, xp, rank } state.
function applyXpGain(currentLevel, currentXp, gain) {
  let level = currentLevel;
  let xp = currentXp + gain;

  while (xp >= xpNeededForLevel(level)) {
    xp -= xpNeededForLevel(level);
    level += 1;
  }

  return { level, xp, rank: rankForLevel(level) };
}

module.exports = { xpNeededForLevel, rankForLevel, applyXpGain };
