import { useCallback, useEffect, useState } from 'react';
import { AddForm } from './AddForm.tsx';
import { Login } from './Login.tsx';
import { api, loadSession, saveSession, type Booking, type Item, type Session } from './api.ts';

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
// "Today" in Baku time (UTC+4), matching the server rule.
const dayFromNow = (offset: number) =>
  new Date(Date.now() + 4 * 3600_000 + offset * 86_400_000).toISOString().slice(0, 10);
const today = dayFromNow(0);
const nowHour = new Date(Date.now() + 4 * 3600_000).getUTCHours();
const WEEK = [0, 1, 2, 3, 4, 5, 6].map(dayFromNow);
const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });

export function App() {
  const [session, setSession] = useState(loadSession);
  const login = (next: Session) => {
    saveSession(next);
    setSession(next);
  };
  const logout = () => {
    void api('/auth/logout', { method: 'POST' }).finally(() => {
      saveSession(null);
      setSession(null);
    });
  };
  return session ? <Dashboard session={session} onLogout={logout} /> : <Login onLogin={login} />;
}

function Dashboard({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const userId = session.id;
  const [rooms, setRooms] = useState<Item[]>([]);
  const [roomId, setRoomId] = useState(0);
  const [date, setDate] = useState(today);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [message, setMessage] = useState({ text: '', error: false });

  const loadBookings = useCallback(async () => {
    setBookings(await api<Booking[]>(`/bookings?roomId=${roomId}&date=${date}`));
  }, [roomId, date]);

  useEffect(() => {
    api<Item[]>('/rooms').then((list) => {
      setRooms(list);
      setRoomId(list[0]?.id ?? 0);
    });
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    const timer = setTimeout(() => setMessage({ text: '', error: false }), 3500);
    return () => clearTimeout(timer);
  }, [message]);

  async function run(action: () => Promise<unknown>, success: string): Promise<boolean> {
    let ok = true;
    try {
      await action();
      setMessage({ text: success, error: false });
    } catch (error) {
      ok = false;
      setMessage({ text: error instanceof Error ? error.message : 'Failed', error: true });
    }
    await loadBookings();
    return ok;
  }

  const addRoom = (name: string) =>
    run(async () => {
      const room = await api<Item>('/rooms', { method: 'POST', body: JSON.stringify({ name }) });
      setRooms((list) => [...list, room]);
      setRoomId(room.id);
    }, 'Room added');

  const book = (hour: number) =>
    run(
      () => api('/bookings', { method: 'POST', body: JSON.stringify({ roomId, date, hour }) }),
      'Room booked',
    );

  const cancel = (id: number) =>
    run(() => api(`/bookings/${id}`, { method: 'DELETE' }), 'Booking cancelled');

  const room = rooms.find((r) => r.id === roomId);
  const hasStarted = (hour: number) => date === today && hour <= nowHour;
  const available = HOURS.filter(
    (hour) => !hasStarted(hour) && !bookings.some((b) => b.hour === hour),
  ).length;
  const stats = [
    ['Available', available, 'free'],
    ['Your bookings', bookings.filter((b) => b.userId === userId).length, 'mine'],
    ['Booked by others', bookings.filter((b) => b.userId !== userId).length, 'taken'],
  ] as const;

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          <span className="logo">RB</span>
          <div>
            <strong>Room Booking</strong>
            <small>University spaces</small>
          </div>
        </div>
        <h2>Rooms</h2>
        <nav>
          {rooms.map((r) => (
            <button
              key={r.id}
              className={r.id === roomId ? 'room active' : 'room'}
              onClick={() => setRoomId(r.id)}
            >
              {r.name}
            </button>
          ))}
        </nav>
        {session.role === 'admin' && <AddForm placeholder="New room" onAdd={addRoom} />}
        <div className="account">
          <h2>Signed in</h2>
          <div className="who">
            <span className="avatar">{session.name.charAt(0).toUpperCase()}</span>
            <strong>{session.name}</strong>
          </div>
          <button onClick={onLogout}>Sign out</button>
        </div>
      </aside>

      <main>
        <header>
          <div>
            <h1>{room?.name ?? 'No room yet'}</h1>
            <p>{format(date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>
          <input
            type="date"
            aria-label="Date"
            min={today}
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
        </header>

        <div className="week">
          {WEEK.map((day) => (
            <button
              key={day}
              className={day === date ? 'day active' : 'day'}
              onClick={() => setDate(day)}
            >
              <small>{format(day, { weekday: 'short' })}</small>
              <strong>{format(day, { day: 'numeric' })}</strong>
            </button>
          ))}
        </div>

        {!room ? (
          <p className="empty">No rooms yet. An admin needs to add one.</p>
        ) : (
          <>
            <div className="stats">
              {stats.map(([label, value, kind]) => (
                <div key={kind} className={`stat ${kind}`}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <div className="slots">
              {HOURS.map((hour) => {
                const booking = bookings.find((b) => b.hour === hour);
                const started = hasStarted(hour);
                const kind = booking
                  ? booking.userId === userId
                    ? 'mine'
                    : 'taken'
                  : started
                    ? 'past'
                    : 'free';
                return (
                  <button
                    key={hour}
                    className={`slot ${kind}`}
                    disabled={kind === 'taken' || kind === 'past'}
                    onClick={() => (booking ? cancel(booking.id) : book(hour))}
                  >
                    <strong>
                      {hour}:00 - {hour + 1}:00
                    </strong>
                    <span>{booking ? booking.userName : 'Open slot'}</span>
                    <em>
                      {{ free: 'Book', mine: 'Cancel', taken: 'Booked', past: 'Passed' }[kind]}
                    </em>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </main>
      {message.text && (
        <p role="status" className={message.error ? 'toast error' : 'toast'}>
          {message.text}
        </p>
      )}
    </div>
  );
}
