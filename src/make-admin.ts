import { openDb } from './db.ts';

const db = openDb(process.env.DB_PATH ?? 'app.db');
const { changes } = db
  .prepare("UPDATE users SET role = 'admin' WHERE name = ?")
  .run(process.argv[2] ?? '');
console.log(changes ? 'user is now admin' : 'user not found');
process.exitCode = changes ? 0 : 1;
