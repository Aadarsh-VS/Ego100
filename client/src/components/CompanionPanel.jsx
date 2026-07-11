import React from 'react';
import { useCompanion } from '../hooks/useCompanion';
import { characters, characterForVoice } from '../features/characters';

export default function CompanionPanel({ userId, refreshKey }) {
  const { companion, loading, error, refresh, setVoicePack } = useCompanion(userId);

  React.useEffect(() => {
    if (refreshKey !== undefined) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  if (loading) return <p className="muted">Loading companion...</p>;
  if (error) return <div className="error-banner">{error}</div>;
  if (!companion) return null;

  const active = characterForVoice(companion.voice_pack);

  return (
    <div className="companion-panel">
      <div className="stat-row">
        <span>
          {active ? active.name : companion.voice_pack}
          <span className={`mood-badge mood-${companion.current_mood}`} style={{ marginLeft: 8 }}>
            {companion.current_mood}
          </span>
        </span>
      </div>
      {active && <p className="companion-quote">&ldquo;{active.quote}&rdquo;</p>}

      <div className="xp-bar-track">
        <div className="xp-bar-fill companion-trust-fill" style={{ width: `${companion.trust_score}%` }} />
      </div>
      <div className="stat-row">
        <span className="muted">Trust {companion.trust_score}/100</span>
        <select
          value={companion.voice_pack}
          onChange={(e) => setVoicePack(e.target.value)}
        >
          {characters.map((c) => (
            <option key={c.voice} value={c.voice}>{c.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
