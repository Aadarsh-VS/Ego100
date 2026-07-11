const pool = require('../services/db');

const weeklyReviewModel = {
  async findAllByUser(userId) {
    const { rows } = await pool.query(
      'SELECT * FROM weekly_reviews WHERE user_id = $1 ORDER BY week_start DESC',
      [userId]
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM weekly_reviews WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async findByUserAndWeek(userId, weekStart) {
    const { rows } = await pool.query(
      'SELECT * FROM weekly_reviews WHERE user_id = $1 AND week_start = $2',
      [userId, weekStart]
    );
    return rows[0] || null;
  },

  async create({ user_id, week_start, week_end, completion_percentage = 0, locked = false }) {
    const { rows } = await pool.query(
      `INSERT INTO weekly_reviews (user_id, week_start, week_end, completion_percentage, locked)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [user_id, week_start, week_end, completion_percentage, locked]
    );
    return rows[0];
  },

  async update(id, fields) {
    const allowed = ['completion_percentage', 'locked'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findById(id);

    const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = keys.map((k) => fields[k]);

    const { rows } = await pool.query(
      `UPDATE weekly_reviews SET ${setClause} WHERE id = $1 RETURNING *`,
      [id, ...values]
    );
    return rows[0] || null;
  },

  async remove(id) {
    const { rowCount } = await pool.query('DELETE FROM weekly_reviews WHERE id = $1', [id]);
    return rowCount > 0;
  },

  // Computes completion % from quests whose due_date falls within [weekStart, weekEnd].
  // Weeks with no due quests in range count as 0%.
  async computeCompletionForWeek(userId, weekStart, weekEnd) {
    const { rows } = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE due_date BETWEEN $2 AND $3) AS total,
         COUNT(*) FILTER (WHERE due_date BETWEEN $2 AND $3 AND completed) AS done
       FROM quests
       WHERE user_id = $1`,
      [userId, weekStart, weekEnd]
    );
    const { total, done } = rows[0];
    if (Number(total) === 0) return 0;
    return Math.round((Number(done) / Number(total)) * 10000) / 100; // 2 decimal places
  }
};

module.exports = weeklyReviewModel;
