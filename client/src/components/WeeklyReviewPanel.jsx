import React from 'react';
import { useWeeklyReviews } from '../hooks/useWeeklyReviews';

export default function WeeklyReviewPanel({ userId, onReviewLocked }) {
  const { reviews, loading, error, recalculate, lock } = useWeeklyReviews(userId);

  const handleLock = async (id) => {
    await lock(id);
    if (onReviewLocked) onReviewLocked();
  };

  if (loading) return <p className="muted">Loading weekly reviews...</p>;
  if (error) return <div className="error-banner">{error}</div>;
  if (reviews.length === 0) return <p className="muted">No weekly reviews yet.</p>;

  return (
    <ul className="review-list">
      {reviews.map((r) => (
        <li key={r.id} className="review-row">
          <div>
            <span className="review-range">{r.week_start} → {r.week_end}</span>
            {r.locked && <span className="review-locked">Locked</span>}
          </div>
          <div className="review-actions">
            <div className="xp-bar-track review-bar">
              <div className="xp-bar-fill" style={{ width: `${r.completion_percentage}%` }} />
            </div>
            <span className="review-pct">{r.completion_percentage}%</span>
            {!r.locked && (
              <>
                <button onClick={() => recalculate(r.id)}>Recalculate</button>
                <button onClick={() => handleLock(r.id)}>Lock</button>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
