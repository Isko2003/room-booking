import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { cancelBooking, createBooking, listBookings } from './service.ts';

export function bookingsRouter(db: DatabaseSync): Router {
  return Router()
    .get('/', (req, res) => {
      res.json(listBookings(db, Number(req.query.roomId), String(req.query.date)));
    })
    .post('/', (req, res) => {
      res.status(201).json(createBooking(db, req.body ?? {}));
    })
    .delete('/:id', (req, res) => {
      cancelBooking(db, Number(req.params.id), Number(req.header('x-user-id')));
      res.status(204).end();
    });
}
