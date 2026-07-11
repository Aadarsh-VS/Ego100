// Companion mood shifts with trust score, and trust score shifts with
// the user's behavior (completing quests, hitting weekly targets).

const MOODS = ['distant', 'wary', 'neutral', 'warm', 'proud', 'devoted'];

function moodForTrust(trust) {
  if (trust < 15) return 'distant';
  if (trust < 35) return 'wary';
  if (trust < 55) return 'neutral';
  if (trust < 75) return 'warm';
  if (trust < 90) return 'proud';
  return 'devoted';
}

function clampTrust(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

// delta is positive for good behavior (quest completed, week hit target),
// negative for missed commitments (quest overdue, low weekly completion).
function applyTrustDelta(currentTrust, delta) {
  const trust_score = clampTrust(currentTrust + delta);
  return { trust_score, current_mood: moodForTrust(trust_score) };
}

module.exports = { MOODS, moodForTrust, applyTrustDelta };
