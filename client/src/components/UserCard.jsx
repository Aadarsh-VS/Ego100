import React, { useState } from 'react';
import { xpNeededForLevel, xpProgressPercent } from '../features/leveling';
import QuestList from './QuestList';
import WeeklyReviewPanel from './WeeklyReviewPanel';
import CompanionPanel from './CompanionPanel';

export default function UserCard({ user, onAddXp, onUserUpdate }) {
  const [expanded, setExpanded] = useState(false);
  const [companionTick, setCompanionTick] = useState(0);
  const needed = xpNeededForLevel(user.level);
  const percent = xpProgressPercent(user.level, user.xp);

  // Quest completions and weekly review locks can move companion trust
  // server-side; bump this to make CompanionPanel refetch.
  const handleUserUpdate = (updatedUser) => {
    setCompanionTick((t) => t + 1);
    if (onUserUpdate) onUserUpdate(updatedUser);
  };

  return (
    <div className="card">
      <h3 className="card-expandable" onClick={() => setExpanded((e) => !e)}>
        {user.name}
        <span className={`rank-badge rank-${user.rank}`}>Rank {user.rank}</span>
      </h3>
      <div className="muted">{user.email}</div>
      {user.mentor && <div className="muted">Mentor: {user.mentor}</div>}

      <div className="stat-row">
        <span>Level {user.level}</span>
        <span>{user.xp} / {needed} XP</span>
      </div>
      <div className="xp-bar-track">
        <div className="xp-bar-fill" style={{ width: `${percent}%` }} />
      </div>

      <div className="stat-row">
        <span className="discipline">Discipline: {user.discipline_score}</span>
        <button onClick={() => onAddXp(user.id)}>+25 XP</button>
      </div>

      <CompanionPanel userId={user.id} refreshKey={companionTick} />

      {expanded && (
        <>
          <span className="section-label">Quests</span>
          <QuestList userId={user.id} onUserUpdate={handleUserUpdate} />
          <span className="section-label">Weekly reviews</span>
          <WeeklyReviewPanel userId={user.id} onReviewLocked={() => setCompanionTick((t) => t + 1)} />
        </>
      )}
    </div>
  );
}
