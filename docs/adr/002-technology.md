# ADR 002: TypeScript, Express, SQLite
Status: accepted.
Decision: TypeScript on Node 24 (runs .ts directly), Express, built-in node:sqlite, plain SQL migrations.
Why: team knows TypeScript; no build step; no database server.
Double booking: a partial unique index makes the database reject the second insert atomically. A "check then insert" approach could race across processes.
Consequence: SQLite allows one writer at a time; a larger system would move to PostgreSQL.
