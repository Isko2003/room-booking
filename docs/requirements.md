# User stories and acceptance criteria
1. As a user, I register with my name. AC: 201 with id; empty name gives 400.
2. As an admin, I add a room. AC: 201; duplicate name gives 409. non-admin gets 403
3. As a user, I list rooms. AC: all rooms are returned.
4. As a user, I see booked hours of a room on a date. AC: only active bookings.
5. As a user, I book a free slot. AC: 201; unknown room or user gives 404.
6. As a user, I cancel my booking. AC: 204; another user's booking gives 403.
7. As an operator, I check health. AC: GET /health returns 200.

## Core scenarios
**Double booking.** Given room 101 is booked on 2099-01-10 at 10, When another user books it, Then 409.

**Concurrency.** Given a free slot, When 10 requests arrive together, Then one gets 201 and nine get 409.

**Rebooking.** Given a cancelled booking, When the slot is booked again, Then 201.

**Ownership.** Given A's booking, When B cancels it, Then 403.

**Valid time.** Given any room, When the hour is outside 9-17 or the date is past or invalid, Then 400.
