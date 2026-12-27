# Krikbuzz Live
Run: `npm install && npm start`, then open http://localhost:3000 (Node 22.13+).

Env: `SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DB` (path on a persistent disk), `LLM_URL` (full chat-completions URL), `LLM_KEY`, `LLM_MODEL`.
Without an LLM key: template commentary, keyword-based Ask, word-list moderation.

- Reconnect: the client sends its last `seq`; replay and subscribe happen in one synchronous step.
- No invented stats: answers are computed in code; the LLM only picks which one.
- Scoring assumption: 10 for the right bucket, 3 for an adjacent one.
- At 100,000 fans: the single process breaks first. Next step: several WebSocket instances with Redis pub/sub, and cached leaderboard.

## Live demo
https://krikbuzz-live-7s7b.onrender.com

## Tests
Run `node --test` (contract and unit tests).

## Limitations
- Free hosting sleeps when idle, and users and chat reset on restart.
- The AI free tier is rate limited; template commentary is used as a fallback.
- Not done: Redis scaling, innings summary, push notifications, PWA.
