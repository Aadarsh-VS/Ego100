const pool = require('../services/db');

const questModel = {
  async findAllByUser(userId) {
    const { rows } = await pool.query(
      `SELECT * FROM quests WHERE user_id = $1
       ORDER BY completed ASC, due_date ASC NULLS LAST, created_at ASC`,
      [userId]
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM quests WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async create({ user_id, title, type = 'daily', due_date = null, xp_reward = 10, locked = false }) {
    const { rows } = await pool.query(
      `INSERT INTO quests (user_id, title, type, due_date, xp_reward, locked)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [user_id, title, type, due_date, xp_reward, locked]
    );
    return rows[0];
  },

  async update(id, fields) {
    const allowed = ['title', 'type', 'completed', 'locked', 'due_date', 'xp_reward'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findById(id);

    const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = keys.map((k) => fields[k]);

    const { rows } = await pool.query(
      `UPDATE quests SET ${setClause} WHERE id = $1 RETURNING *`,
      [id, ...values]
    );
    return rows[0] || null;
  },

  async remove(id) {
    const { rowCount } = await pool.query('DELETE FROM quests WHERE id = $1', [id]);
    return rowCount > 0;
  }
};

module.exports = questModel;
