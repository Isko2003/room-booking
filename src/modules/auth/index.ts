import { randomBytes } from 'node:crypto';
import { Router, type Request, type RequestHandler } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { AppError } from '../../errors.ts';
import { verifyPassword } from './password.ts';

const SESSION_MS = 24 * 3600_000;
const bearer = (req: Request) => req.header('authorization')?.replace('Bearer ', '') ?? '';

export function requireAuth(db: DatabaseSync): RequestHandler {
  return (req, res, next) => {
    const row = db
      .prepare('SELECT user_id FROM sessions WHERE token = ? AND created_at > ?')
      .get(bearer(req), Date.now() - SESSION_MS);
    if (!row) throw new AppError(401, 'login required');
    res.locals.userId = Number(row.user_id);
    next();
  };
}

export function authRouter(db: DatabaseSync): Router {
  return Router()
    .post('/login', (req, res) => {
      const name = String(req.body?.name ?? '').trim();
      const password = String(req.body?.password ?? '');
      const user = db.prepare('SELECT id, name, password_hash FROM users WHERE name = ?').get(name);
      const hash = user?.password_hash;
      if (!user || typeof hash !== 'string' || !verifyPassword(password, hash))
        throw new AppError(401, 'invalid name or password');
      const token = randomBytes(32).toString('hex');
      db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)').run(
        token,
        user.id,
        Date.now(),
      );
      res.json({ token, id: Number(user.id), name });
    })
    .post('/logout', (req, res) => {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(bearer(req));
      res.status(204).end();
    });
}
