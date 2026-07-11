// Mirrors server/services/xpService.js so the UI can render progress
// without an extra round trip. Keep these two in sync if you tune the curve.

export function xpNeededForLevel(level) {
  return level * 100;
}

export function xpProgressPercent(level, xp) {
  const needed = xpNeededForLevel(level);
  return Math.min(100, Math.round((xp / needed) * 100));
}
