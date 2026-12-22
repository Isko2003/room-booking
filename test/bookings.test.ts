import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { test, type TestContext } from 'node:test';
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

test('a slot that has already started today is rejected', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2099-01-10T08:00:00Z') });
  const db = setup();
  assert.throws(() => createBooking(db, { ...slot, hour: 12 }), { status: 400 });
  assert.ok(createBooking(db, { ...slot, hour: 13 }).id);
});

function start(t: TestContext, db = setup()) {
  const server = createApp(db).listen(0);
  t.after(() => server.close());
  const base = `http://localhost:${(server.address() as AddressInfo).port}`;
  return (path: string, body: object, token = '') =>
    fetch(base + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
}

const eve = { name: 'Eve', password: 'password123' };

test('booking requires login', async (t) => {
  const send = start(t);
  assert.equal((await send('/bookings', slot)).status, 401);
});

test('wrong password is rejected, correct one logs in', async (t) => {
  const send = start(t);
  assert.equal((await send('/users', eve)).status, 201);
  assert.equal((await send('/auth/login', { ...eve, password: 'wrong-password' })).status, 401);
  assert.equal((await send('/auth/login', eve)).status, 200);
});

test('simultaneous HTTP requests create exactly one booking', async (t) => {
  const send = start(t);
  await send('/users', eve);
  const { token } = await (await send('/auth/login', eve)).json();
  const body = { roomId: 1, date: slot.date, hour: slot.hour };
  const statuses = (
    await Promise.all(Array.from({ length: 10 }, () => send('/bookings', body, token)))
  ).map((r) => r.status);
  assert.equal(statuses.filter((s) => s === 201).length, 1);
  assert.equal(statuses.filter((s) => s === 409).length, 9);
});

test('only an admin can add a room', async (t) => {
  const db = setup();
  const send = start(t, db);
  await send('/users', eve);
  const { token } = await (await send('/auth/login', eve)).json();
  assert.equal((await send('/rooms', { name: '202' }, token)).status, 403);
  db.exec("UPDATE users SET role = 'admin' WHERE name = 'Eve'");
  assert.equal((await send('/rooms', { name: '202' }, token)).status, 201);
});
