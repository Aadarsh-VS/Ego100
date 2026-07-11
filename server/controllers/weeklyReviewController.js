const weeklyReviewModel = require('../models/weeklyReviewModel');
const aiCompanionModel = require('../models/aiCompanionModel');
const { applyTrustDelta } = require('../services/moodService');

async function getReviewsForUser(req, res, next) {
  try {
    const reviews = await weeklyReviewModel.findAllByUser(req.params.userId);
    res.json(reviews);
  } catch (err) {
    next(err);
  }
}

async function createReview(req, res, next) {
  try {
    const { user_id, week_start, week_end } = req.body;
    if (!user_id || !week_start || !week_end) {
      return res.status(400).json({ error: 'user_id, week_start and week_end are required' });
    }

    const existing = await weeklyReviewModel.findByUserAndWeek(user_id, week_start);
    if (existing) return res.status(409).json({ error: 'A review for this week already exists' });

    const completion_percentage = await weeklyReviewModel.computeCompletionForWeek(
      user_id,
      week_start,
      week_end
    );

    const review = await weeklyReviewModel.create({
      user_id,
      week_start,
      week_end,
      completion_percentage
    });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
}

// POST /api/weekly-reviews/:id/recalculate
// Re-derives completion_percentage from current quest data. No-op if the review is locked.
async function recalculateReview(req, res, next) {
  try {
    const review = await weeklyReviewModel.findById(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (review.locked) {
      return res.status(403).json({ error: 'Review is locked and cannot be recalculated' });
    }

    const completion_percentage = await weeklyReviewModel.computeCompletionForWeek(
      review.user_id,
      review.week_start,
      review.week_end
    );
    const updated = await weeklyReviewModel.update(review.id, { completion_percentage });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

// POST /api/weekly-reviews/:id/lock
// Freezes the review so it stops changing (e.g. once the week has closed out).
async function lockReview(req, res, next) {
  try {
    const review = await weeklyReviewModel.findById(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });

    const completion_percentage = await weeklyReviewModel.computeCompletionForWeek(
      review.user_id,
      review.week_start,
      review.week_end
    );
    const updated = await weeklyReviewModel.update(review.id, {
      completion_percentage,
      locked: true
    });

    // A strong week builds trust with the companion; a weak one erodes it.
    const trustDelta = completion_percentage >= 80 ? 8 : completion_percentage < 40 ? -8 : 0;
    if (trustDelta !== 0) {
      const companion = await aiCompanionModel.findOrCreate(review.user_id);
      const { trust_score, current_mood } = applyTrustDelta(companion.trust_score, trustDelta);
      await aiCompanionModel.update(review.user_id, { trust_score, current_mood });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function deleteReview(req, res, next) {
  try {
    const deleted = await weeklyReviewModel.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Review not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getReviewsForUser,
  createReview,
  recalculateReview,
  lockReview,
  deleteReview
};
