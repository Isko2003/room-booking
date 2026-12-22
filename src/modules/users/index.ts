import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { AppError, requireName } from '../../errors.ts';
import { hashPassword } from '../auth/password.ts';

export function usersRouter(db: DatabaseSync): Router {
  return Router().post('/', (req, res) => {
    const name = requireName(req.body?.name);
    const password = String(req.body?.password ?? '');
    if (password.length < 8) throw new AppError(400, 'password must be at least 8 characters');
    if (db.prepare('SELECT 1 FROM users WHERE name = ?').get(name))
      throw new AppError(409, 'name is already taken');
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users (name, password_hash) VALUES (?, ?)')
      .run(name, hashPassword(password));
    res.status(201).json({ id: Number(lastInsertRowid), name });
  });
}
