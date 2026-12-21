# ADR 003: React with Vite
Status: accepted.
Decision: a React + TypeScript single-page app in `web/`, built by Vite and served by Express.
Why: the team knows React; typed components; one container and one origin, so no CORS setup.
Consequence: a build step, done in a separate Docker stage.
