import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { cancelBooking, createBooking, listBookings } from './service.ts';

export function bookingsRouter(db: DatabaseSync): Router {
  return Router()
    .get('/', (req, res) => {
      res.json(listBookings(db, Number(req.query.roomId), String(req.query.date)));
    })
    .post('/', (req, res) => {
      // The user comes from the session, never from the request body.
      res.status(201).json(createBooking(db, { ...req.body, userId: res.locals.userId }));
    })
    .delete('/:id', (req, res) => {
      cancelBooking(db, Number(req.params.id), res.locals.userId);
      res.status(204).end();
    });
}
