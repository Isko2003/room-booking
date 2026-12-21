import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { createApp } from '../src/app.ts';
import { openDb } from '../src/db.ts';
import { cancelBooking, createBooking } from '../src/modules/bookings/service.ts';

const slot = { roomId: 1, userId: 1, date: '2099-01-10', hour: 10 };

function setup() {
  const db = openDb(':memory:');
  db.exec("INSERT INTO users (name) VALUES ('A'), ('B'); INSERT INTO rooms (name) VALUES ('101')");
  return db;
}

test('rejects a double booking', () => {
  const db = setup();
  createBooking(db, slot);
  assert.throws(() => createBooking(db, { ...slot, userId: 2 }), { status: 409 });
});

test('a cancelled slot can be booked again', () => {
  const db = setup();
  cancelBooking(db, createBooking(db, slot).id, 1);
  assert.ok(createBooking(db, { ...slot, userId: 2 }).id);
});

test('only the owner can cancel', () => {
  const db = setup();
  const { id } = createBooking(db, slot);
  assert.throws(() => cancelBooking(db, id, 2), { status: 403 });
});

test('rejects invalid hour, past date and impossible date', () => {
  const db = setup();
  for (const bad of [{ hour: 8 }, { hour: 18 }, { date: '2000-01-01' }, { date: '2099-02-30' }])
    assert.throws(() => createBooking(db, { ...slot, ...bad }), { status: 400 });
});

test('simultaneous HTTP requests create exactly one booking', async (t) => {
  const server = createApp(setup()).listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${(server.address() as AddressInfo).port}/bookings`;
  const send = () =>
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(slot),
    });
  const statuses = (await Promise.all(Array.from({ length: 10 }, send))).map((r) => r.status);
  assert.equal(statuses.filter((s) => s === 201).length, 1);
  assert.equal(statuses.filter((s) => s === 409).length, 9);
});
