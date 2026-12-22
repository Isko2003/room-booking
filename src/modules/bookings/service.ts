import type { DatabaseSync } from 'node:sqlite';
import { AppError } from '../../errors.ts';

export interface NewBooking {
  roomId: number;
  userId: number;
  date: string;
  hour: number;
}

function validate({ roomId, userId, date, hour }: NewBooking): void {
  if (!Number.isInteger(roomId) || !Number.isInteger(userId))
    throw new AppError(400, 'roomId and userId must be integers');
  if (!Number.isInteger(hour) || hour < 9 || hour > 17)
    throw new AppError(400, 'hour must be between 9 and 17');
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date)
    throw new AppError(400, 'date must be YYYY-MM-DD');
  // "Today" is calculated in Baku time (UTC+4).
  const today = new Date(Date.now() + 4 * 3600_000).toISOString().slice(0, 10);
  if (date < today) throw new AppError(400, 'date is in the past');
  const nowHour = new Date(Date.now() + 4 * 3600_000).getUTCHours();
  if (date === today && hour <= nowHour) throw new AppError(400, 'slot has already started');
}

export function createBooking(db: DatabaseSync, booking: NewBooking) {
  validate(booking);
  const { roomId, userId, date, hour } = booking;
  try {
    const result = db
      .prepare('INSERT INTO bookings (room_id, user_id, date, hour) VALUES (?, ?, ?, ?)')
      .run(roomId, userId, date, hour);
    return { id: Number(result.lastInsertRowid), ...booking };
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.includes('UNIQUE')) throw new AppError(409, 'slot is already booked');
    if (message.includes('FOREIGN KEY')) throw new AppError(404, 'room or user not found');
    throw error;
  }
}

export function cancelBooking(db: DatabaseSync, id: number, userId: number): void {
  const row = db.prepare('SELECT user_id FROM bookings WHERE id = ? AND cancelled = 0').get(id);
  if (!row) throw new AppError(404, 'booking not found');
  if (row.user_id !== userId) throw new AppError(403, 'only the owner can cancel');
  db.prepare('UPDATE bookings SET cancelled = 1 WHERE id = ?').run(id);
}

export function listBookings(db: DatabaseSync, roomId: number, date: string) {
  return db
    .prepare(
      `SELECT b.id, b.hour, b.user_id AS userId, u.name AS userName
       FROM bookings b JOIN users u ON u.id = b.user_id
       WHERE b.room_id = ? AND b.date = ? AND b.cancelled = 0`,
    )
    .all(roomId, date);
}
