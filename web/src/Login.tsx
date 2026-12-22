import { useState, type FormEvent } from 'react';
import { api, type Session } from './api.ts';

export function Login({ onLogin }: { onLogin: (session: Session) => void }) {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const body = JSON.stringify({ name, password });
      if (register) await api('/users', { method: 'POST', body });
      onLogin(await api<Session>('/auth/login', { method: 'POST', body }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    }
  }

  return (
    <form className="login" onSubmit={submit}>
      <h1>Room Booking</h1>
      <p>{register ? 'Create your account' : 'Sign in to book a room'}</p>
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input
        type="password"
        placeholder="Password (min 8 characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <p className="message error">{error}</p>}
      <button className="primary">{register ? 'Create account' : 'Sign in'}</button>
      <button type="button" onClick={() => setRegister(!register)}>
        {register ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  );
}
