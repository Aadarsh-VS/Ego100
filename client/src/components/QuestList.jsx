import React from 'react';
import { useQuests } from '../hooks/useQuests';

const TYPE_LABEL = {
  daily: 'Daily',
  weekly: 'Weekly',
  milestone: 'Milestone'
};

export default function QuestList({ userId, onUserUpdate }) {
  const { quests, loading, error, complete } = useQuests(userId);

  const handleComplete = async (questId) => {
    try {
      const result = await complete(questId);
      if (onUserUpdate) onUserUpdate(result.user);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p className="muted">Loading quests...</p>;
  if (error) return <div className="error-banner">{error}</div>;
  if (quests.length === 0) return <p className="muted">No quests yet.</p>;

  return (
    <ul className="quest-list">
      {quests.map((q) => (
        <li key={q.id} className={`quest-row ${q.completed ? 'quest-done' : ''}`}>
          <div>
            <span className="quest-title">{q.title}</span>
            <span className="quest-type">{TYPE_LABEL[q.type] || q.type}</span>
            {q.due_date && <span className="quest-due">Due {q.due_date}</span>}
          </div>
          <div className="quest-actions">
            <span className="quest-xp">+{q.xp_reward} XP</span>
            {q.locked ? (
              <span className="quest-locked">Locked</span>
            ) : q.completed ? (
              <span className="quest-check">Done</span>
            ) : (
              <button onClick={() => handleComplete(q.id)}>Complete</button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
