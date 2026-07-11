import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

export function useWeeklyReviews(userId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getWeeklyReviews(userId);
      setReviews(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const recalculate = useCallback(async (id) => {
    const updated = await api.recalculateWeeklyReview(id);
    setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    return updated;
  }, []);

  const lock = useCallback(async (id) => {
    const updated = await api.lockWeeklyReview(id);
    setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    return updated;
  }, []);

  return { reviews, loading, error, refresh, recalculate, lock };
}
