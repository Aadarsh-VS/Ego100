const express = require('express');
const router = express.Router();
const {
  getReviewsForUser,
  createReview,
  recalculateReview,
  lockReview,
  deleteReview
} = require('../controllers/weeklyReviewController');

router.get('/user/:userId', getReviewsForUser);
router.post('/', createReview);
router.post('/:id/recalculate', recalculateReview);
router.post('/:id/lock', lockReview);
router.delete('/:id', deleteReview);

module.exports = router;
