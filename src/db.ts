import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

export function openDb(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)');
  const dir = new URL('../migrations/', import.meta.url);
  for (const name of readdirSync(dir).sort()) {
    if (db.prepare('SELECT 1 FROM migrations WHERE name = ?').get(name)) continue;
    db.exec('BEGIN');
    db.exec(readFileSync(new URL(name, dir), 'utf8'));
    db.prepare('INSERT INTO migrations VALUES (?)').run(name);
    db.exec('COMMIT');
  }
  return db;
}
