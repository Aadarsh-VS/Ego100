import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

export function useQuests(userId) {
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getQuests(userId);
      setQuests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const complete = useCallback(async (questId) => {
    const result = await api.completeQuest(questId);
    setQuests((prev) => prev.map((q) => (q.id === result.quest.id ? result.quest : q)));
    return result;
  }, []);

  return { quests, loading, error, refresh, complete };
}
