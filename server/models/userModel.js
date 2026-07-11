const pool = require('../services/db');

const userModel = {
  async findAll() {
    const { rows } = await pool.query(
      'SELECT * FROM users ORDER BY level DESC, xp DESC, created_at ASC'
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async findByEmail(email) {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0] || null;
  },

  async create({ name, email, mentor = null }) {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, mentor)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, email, mentor]
    );
    return rows[0];
  },

  async update(id, fields) {
    const allowed = ['name', 'email', 'mentor', 'level', 'xp', 'rank', 'discipline_score'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findById(id);

    const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = keys.map((k) => fields[k]);

    const { rows } = await pool.query(
      `UPDATE users SET ${setClause} WHERE id = $1 RETURNING *`,
      [id, ...values]
    );
    return rows[0] || null;
  },

  async remove(id) {
    const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [id]);
    return rowCount > 0;
  },

  async logXpEvent(userId, amount, reason) {
    await pool.query(
      'INSERT INTO xp_events (user_id, amount, reason) VALUES ($1, $2, $3)',
      [userId, amount, reason]
    );
  }
};

module.exports = userModel;
