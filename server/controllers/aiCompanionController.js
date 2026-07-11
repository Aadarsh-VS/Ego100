const aiCompanionModel = require('../models/aiCompanionModel');
const { MOODS, applyTrustDelta } = require('../services/moodService');
const { VALID_VOICES } = require('../services/characters');

async function getCompanion(req, res, next) {
  try {
    const companion = await aiCompanionModel.findOrCreate(req.params.userId);
    res.json(companion);
  } catch (err) {
    next(err);
  }
}

async function setVoicePack(req, res, next) {
  try {
    const { voice_pack } = req.body;
    if (!voice_pack) return res.status(400).json({ error: 'voice_pack is required' });
    if (!VALID_VOICES.includes(voice_pack)) {
      return res.status(400).json({ error: `voice_pack must be one of: ${VALID_VOICES.join(', ')}` });
    }

    await aiCompanionModel.findOrCreate(req.params.userId);
    const updated = await aiCompanionModel.update(req.params.userId, { voice_pack });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

// POST /api/companions/user/:userId/trust  { delta, reason? }
// Nudges trust up or down and recomputes mood from the new score.
async function adjustTrust(req, res, next) {
  try {
    const { delta } = req.body;
    if (typeof delta !== 'number') {
      return res.status(400).json({ error: 'delta must be a number' });
    }

    const companion = await aiCompanionModel.findOrCreate(req.params.userId);
    const { trust_score, current_mood } = applyTrustDelta(companion.trust_score, delta);
    const updated = await aiCompanionModel.update(req.params.userId, {
      trust_score,
      current_mood
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

function getMoods(req, res) {
  res.json(MOODS);
}

function getCharacters(req, res) {
  res.json(require('../services/characters').characters);
}

module.exports = { getCompanion, setVoicePack, adjustTrust, getMoods, getCharacters };
