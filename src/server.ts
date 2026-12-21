import { createApp } from './app.ts';
import { openDb } from './db.ts';

createApp(openDb(process.env.DB_PATH ?? 'app.db')).listen(3000, () =>
  console.log(JSON.stringify({ message: 'listening', port: 3000 })),
);
