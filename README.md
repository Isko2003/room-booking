# Room Booking
HTTP API for booking university rooms and labs in one-hour slots (09:00-18:00).

Run: `docker compose up --build` (http://localhost:3000/health)
Test (Node 24): `npm ci && npm test`

All endpoints except `/health`, `POST /users` and `POST /auth/login` need `Authorization: Bearer <token>`.

| Method | Path | Input |
|---|---|---|
| POST | /users | `{"name","password"}` (min 8 characters) |
| POST | /auth/login, /auth/logout | `{"name","password"}` |
| GET, POST | /rooms | `{"name"}` |
| GET | /bookings?roomId=1&date=2099-01-10 | |
| POST | /bookings | `{"roomId","date","hour"}` |
| DELETE | /bookings/:id | |

Limitations: no password reset or login rate limiting; SQLite allows one writer at a time (see ADR 002).
