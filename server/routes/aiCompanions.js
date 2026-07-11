const express = require('express');
const router = express.Router();
const {
  getCompanion,
  setVoicePack,
  adjustTrust,
  getMoods,
  getCharacters
} = require('../controllers/aiCompanionController');

router.get('/moods', getMoods);
router.get('/characters', getCharacters);
router.get('/user/:userId', getCompanion);
router.patch('/user/:userId/voice-pack', setVoicePack);
router.post('/user/:userId/trust', adjustTrust);

module.exports = router;
