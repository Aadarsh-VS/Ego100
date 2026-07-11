import React, { useState } from 'react';
import { api } from '../services/api';

export default function NewUserForm({ onCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mentor, setMentor] = useState('King');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.createUser({ name, email, mentor });
      setName('');
      setEmail('');
      if (onCreated) onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="new-user-form" onSubmit={handleSubmit}>
      <input
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        placeholder="Your email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <select value={mentor} onChange={(e) => setMentor(e.target.value)}>
        <option value="King">King</option>
        <option value="Strategist">Strategist</option>
        <option value="Monster">Monster</option>
      </select>
      <button type="submit" disabled={submitting}>
        {submitting ? 'Creating...' : 'Create profile'}
      </button>
      {error && <div className="error-banner">{error}</div>}
    </form>
  );
}
