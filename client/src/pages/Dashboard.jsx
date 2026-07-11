import React from 'react';
import { useUsers } from '../hooks/useUsers';
import UserCard from '../components/UserCard';
import NewUserForm from '../components/NewUserForm';

export default function Dashboard() {
  const { users, loading, error, addXp, refresh } = useUsers();

  const handleAddXp = async (id) => {
    try {
      await addXp(id, 25, 'Completed a task');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUserUpdate = () => {
    refresh();
  };

  return (
    <div className="app">
      <h1>ego100</h1>
      <p className="muted">Level up through discipline. Click a name to see quests.</p>

      {error && <div className="error-banner">{error}</div>}
      {loading && <p className="muted">Loading...</p>}

      {!loading && users.length === 0 && !error && (
        <>
          <p className="muted">No profiles yet — create the first one below.</p>
          <NewUserForm onCreated={refresh} />
        </>
      )}

      <div className="grid">
        {users.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            onAddXp={handleAddXp}
            onUserUpdate={handleUserUpdate}
          />
        ))}
      </div>

      {!loading && users.length > 0 && (
        <>
          <span className="section-label">Add another profile</span>
          <NewUserForm onCreated={refresh} />
        </>
      )}
    </div>
  );
}
