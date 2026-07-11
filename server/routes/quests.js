const express = require('express');
const router = express.Router();
const {
  getQuestsForUser,
  createQuest,
  updateQuest,
  deleteQuest,
  completeQuest
} = require('../controllers/questController');

router.get('/user/:userId', getQuestsForUser);
router.post('/', createQuest);
router.patch('/:id', updateQuest);
router.delete('/:id', deleteQuest);
router.post('/:id/complete', completeQuest);

module.exports = router;
