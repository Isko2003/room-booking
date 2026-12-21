# ADR 001: Modular monolith
Status: accepted.
Decision: one deployable app with modules users, rooms, bookings; each exposes a public `index.ts`.
Why: two-person team, small domain, one deployment.
Consequence: modules scale together. Modules share one database.
