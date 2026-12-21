import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { requireName } from '../../errors.ts';

export function usersRouter(db: DatabaseSync): Router {
  return Router().post('/', (req, res) => {
    const name = requireName(req.body?.name);
    const { lastInsertRowid } = db.prepare('INSERT INTO users (name) VALUES (?)').run(name);
    res.status(201).json({ id: Number(lastInsertRowid), name });
  });
}
