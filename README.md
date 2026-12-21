# Room Booking

HTTP API for booking university rooms and labs in one-hour slots (09:00-18:00).

Run: `docker compose up --build` (http://localhost:3000/health)
Test (Node 24): `npm ci && npm test`

| Method | Path                               | Input                               |
| ------ | ---------------------------------- | ----------------------------------- |
| POST   | /users, /rooms                     | `{"name"}`                          |
| GET    | /rooms                             |                                     |
| GET    | /bookings?roomId=1&date=2099-01-10 |                                     |
| POST   | /bookings                          | `{"roomId","userId","date","hour"}` |
| DELETE | /bookings/:id                      | header `x-user-id`                  |

Limitation: there is no authentication; `x-user-id` is trusted.

Web UI: http://localhost:3000
