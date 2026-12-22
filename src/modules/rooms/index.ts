import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { AppError, requireName } from '../../errors.ts';
import { requireAdmin } from '../auth/index.ts';

export function roomsRouter(db: DatabaseSync): Router {
  return Router()
    .get('/', (_req, res) => {
      res.json(db.prepare('SELECT id, name FROM rooms').all());
    })
    .post('/', requireAdmin, (req, res) => {
      const name = requireName(req.body?.name);
      if (db.prepare('SELECT 1 FROM rooms WHERE name = ?').get(name))
        throw new AppError(409, 'room already exists');
      const { lastInsertRowid } = db.prepare('INSERT INTO rooms (name) VALUES (?)').run(name);
      res.status(201).json({ id: Number(lastInsertRowid), name });
    });
}
