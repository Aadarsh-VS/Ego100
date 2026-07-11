const userModel = require('../models/userModel');
const { applyXpGain, xpNeededForLevel } = require('../services/xpService');

async function getUsers(req, res, next) {
  try {
    const users = await userModel.findAll();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await userModel.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ ...user, xpToNextLevel: xpNeededForLevel(user.level) });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { name, email, mentor } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }
    const existing = await userModel.findByEmail(email);
    if (existing) return res.status(409).json({ error: 'Email already in use' });

    const user = await userModel.create({ name, email, mentor });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const user = await userModel.update(req.params.id, req.body);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const deleted = await userModel.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'User not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /api/users/:id/xp  { amount, reason }
async function addXp(req, res, next) {
  try {
    const { amount, reason } = req.body;
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: 'amount must be a positive number' });
    }

    const user = await userModel.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { level, xp, rank } = applyXpGain(user.level, user.xp, amount);
    const updated = await userModel.update(user.id, { level, xp, rank });
    await userModel.logXpEvent(user.id, amount, reason || null);

    res.json({
      ...updated,
      leveledUp: level > user.level,
      xpToNextLevel: xpNeededForLevel(level)
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getUsers, getUser, createUser, updateUser, deleteUser, addXp };
