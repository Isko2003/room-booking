CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY,
  room_id INTEGER NOT NULL REFERENCES rooms(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  date TEXT NOT NULL,
  hour INTEGER NOT NULL CHECK (hour BETWEEN 9 AND 17),
  cancelled INTEGER NOT NULL DEFAULT 0
);
-- Core rule: one active booking per room, date and hour.
CREATE UNIQUE INDEX one_active_booking ON bookings(room_id, date, hour) WHERE cancelled = 0;
