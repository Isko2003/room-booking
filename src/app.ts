import express, { type ErrorRequestHandler } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { AppError } from './errors.ts';
import { authRouter, requireAuth } from './modules/auth/index.ts';
import { bookingsRouter } from './modules/bookings/index.ts';
import { roomsRouter } from './modules/rooms/index.ts';
import { usersRouter } from './modules/users/index.ts';

const log = (data: object) => console.log(JSON.stringify({ time: new Date(), ...data }));

export function createApp(db: DatabaseSync) {
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    res.on('finish', () =>
      log({ method: req.method, url: req.originalUrl, status: res.statusCode }),
    );
    next();
  });
  app.use(express.static(new URL('../public', import.meta.url).pathname));
  app.get('/health', (_req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok' });
  });
  app.use('/users', usersRouter(db));
  app.use('/auth', authRouter(db));
  app.use('/rooms', requireAuth(db), roomsRouter(db));
  app.use('/bookings', requireAuth(db), bookingsRouter(db));
  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    const status = error instanceof AppError ? error.status : (error.status ?? 500);
    if (status >= 500) log({ level: 'error', message: String(error) });
    res.status(status).json({ error: status >= 500 ? 'internal error' : error.message });
  };
  app.use(onError);
  return app;
}
