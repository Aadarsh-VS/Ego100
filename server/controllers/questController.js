const pool = require('../services/db');
const questModel = require('../models/questModel');
const userModel = require('../models/userModel');
const aiCompanionModel = require('../models/aiCompanionModel');
const { applyXpGain, xpNeededForLevel } = require('../services/xpService');
const { applyTrustDelta } = require('../services/moodService');

async function getQuestsForUser(req, res, next) {
  try {
    const quests = await questModel.findAllByUser(req.params.userId);
    res.json(quests);
  } catch (err) {
    next(err);
  }
}

async function createQuest(req, res, next) {
  try {
    const { user_id, title, type, due_date, xp_reward, locked } = req.body;
    if (!user_id || !title) {
      return res.status(400).json({ error: 'user_id and title are required' });
    }
    const quest = await questModel.create({ user_id, title, type, due_date, xp_reward, locked });
    res.status(201).json(quest);
  } catch (err) {
    next(err);
  }
}

async function updateQuest(req, res, next) {
  try {
    const quest = await questModel.update(req.params.id, req.body);
    if (!quest) return res.status(404).json({ error: 'Quest not found' });
    res.json(quest);
  } catch (err) {
    next(err);
  }
}

async function deleteQuest(req, res, next) {
  try {
    const deleted = await questModel.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Quest not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /api/quests/:id/complete
// Marks the quest complete and awards its XP to the owning user, atomically.
async function completeQuest(req, res, next) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: questRows } = await client.query(
      'SELECT * FROM quests WHERE id = $1 FOR UPDATE',
      [req.params.id]
    );
    const quest = questRows[0];
    if (!quest) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Quest not found' });
    }
    if (quest.locked) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Quest is locked' });
    }
    if (quest.completed) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Quest already completed' });
    }

    const { rows: userRows } = await client.query(
      'SELECT * FROM users WHERE id = $1 FOR UPDATE',
      [quest.user_id]
    );
    const user = userRows[0];
    if (!user) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Owning user not found' });
    }

    const { level, xp, rank } = applyXpGain(user.level, user.xp, quest.xp_reward);

    await client.query(
      'UPDATE users SET level = $1, xp = $2, rank = $3 WHERE id = $4',
      [level, xp, rank, user.id]
    );
    await client.query(
      'INSERT INTO xp_events (user_id, amount, reason) VALUES ($1, $2, $3)',
      [user.id, quest.xp_reward, `Quest: ${quest.title}`]
    );
    const { rows: updatedQuestRows } = await client.query(
      'UPDATE quests SET completed = true WHERE id = $1 RETURNING *',
      [quest.id]
    );

    await client.query('COMMIT');

    // Companion trust is nudged outside the main transaction — it's a
    // secondary effect, not something that should roll back the quest.
    const companion = await aiCompanionModel.findOrCreate(user.id);
    const { trust_score, current_mood } = applyTrustDelta(companion.trust_score, 3);
    await aiCompanionModel.update(user.id, { trust_score, current_mood });

    res.json({
      quest: updatedQuestRows[0],
      user: {
        ...user,
        level,
        xp,
        rank,
        leveledUp: level > user.level,
        xpToNextLevel: xpNeededForLevel(level)
      }
    });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getQuestsForUser,
  createQuest,
  updateQuest,
  deleteQuest,
  completeQuest
};
