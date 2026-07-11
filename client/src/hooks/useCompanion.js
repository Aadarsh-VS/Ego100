import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

export function useCompanion(userId) {
  const [companion, setCompanion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCompanion(userId);
      setCompanion(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setVoicePack = useCallback(
    async (voicePack) => {
      const updated = await api.setVoicePack(userId, voicePack);
      setCompanion(updated);
      return updated;
    },
    [userId]
  );

  return { companion, loading, error, refresh, setVoicePack };
}
