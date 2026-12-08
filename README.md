# Wobble Wars — Stage 3: Arenas & Chaos

Stage 3 builds on the Stage 2 combat prototype. It adds a timed match loop, five arena themes, random arena selection, server-broadcast chaos events, a live match clock, and a match-end result when the timer expires.

## Included in Stage 3

- Five arena themes: Sky Island, Toy Factory, Slippery Mountain, Banana Beach, and Neon Madness.
- Server-selected arena at match start.
- Three-minute match timer broadcast by the server.
- Random chaos events: Low Gravity, Wind Gust, Bounce Floor, and Slippery Floor.
- Chaos event banner and local physics reactions.
- Match result when the timer expires; the highest-scoring surviving player wins.
- Existing Stage 2 punch, grab, throw, room, and player UI features retained.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Run locally

From this directory:

```bash
npm install
npm run dev
```

The Vite client runs at `http://localhost:5173` and the Socket.IO server runs at `http://localhost:3001`.

To build both workspaces:

```bash
npm run build
```

## Environment

The client defaults to `http://localhost:3001`. For deployment, set `VITE_SERVER_URL` to the public Socket.IO server URL before building the client.

## Important prototype limitations

This is still a development prototype. Player movement and elimination are reported by clients, and each client simulates its own local ragdoll. A production competitive release still needs authoritative server-side physics/state validation, remote ragdoll pose replication, robust reconnect handling, rate limits, persistence, and load testing. Chaos effects currently apply to the local player's simulation; the server synchronizes the event schedule, not deterministic physics outcomes.
