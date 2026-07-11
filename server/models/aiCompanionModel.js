const pool = require('../services/db');

const aiCompanionModel = {
  async findByUser(userId) {
    const { rows } = await pool.query('SELECT * FROM ai_companions WHERE user_id = $1', [userId]);
    return rows[0] || null;
  },

  async create({ user_id, trust_score = 50, current_mood = 'neutral', voice_pack = 'king_voice' }) {
    const { rows } = await pool.query(
      `INSERT INTO ai_companions (user_id, trust_score, current_mood, voice_pack)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, trust_score, current_mood, voice_pack]
    );
    return rows[0];
  },

  async update(userId, fields) {
    const allowed = ['trust_score', 'current_mood', 'voice_pack'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findByUser(userId);

    const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = keys.map((k) => fields[k]);

    const { rows } = await pool.query(
      `UPDATE ai_companions SET ${setClause} WHERE user_id = $1 RETURNING *`,
      [userId, ...values]
    );
    return rows[0] || null;
  },

  // Ensures a companion row exists for a user, creating a default one if not.
  async findOrCreate(userId) {
    const existing = await this.findByUser(userId);
    if (existing) return existing;
    return this.create({ user_id: userId });
  }
};

module.exports = aiCompanionModel;
