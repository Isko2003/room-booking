# ADR 004: Password login with server-side sessions
Status: accepted.
Decision: passwords are hashed with scrypt and a random salt; login creates a random token stored in the `sessions` table (24 hours); the API reads the user from the `Authorization: Bearer` header.
Why: the previous `x-user-id` header could be forged by anyone. The user is now taken from the session, never from the request body.
Consequence: no password reset and no login rate limiting yet.
