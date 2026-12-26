# Science Kingdom Games

Two complementary science-learning games in one repository:

- **Valence** (`apps/valence`) is a chemistry adventure for web and Android, with chapter-based lessons, simulations, puzzles, and offline mobile support.
- **Materials Science** (`apps/materials`) is a seven-sector game with missions, an interactive lab, exams, a formula reference, and badges.

The duplicate materials-science implementation was intentionally left out; this repository keeps one materials game alongside the separate chemistry game.

## Requirements

- Node.js 22 or later
- npm

## Setup

From the repository root:

```sh
npm run setup
```

This installs each app's dependencies using its own package manifest and lockfile.

Valence runs with local saves by default. Configure `DATABASE_URL` with a PostgreSQL connection string to enable its cloud-save API and leaderboard.

## Run a game

```sh
npm run dev:valence
npm run dev:materials
```

Run either command from the repository root. The Valence web app and Materials Science Vite app use their respective development servers.

## Build and type-check

```sh
npm run build
npm run typecheck
```

Each app remains independently buildable from its directory. See [`apps/valence/README.md`](apps/valence/README.md) for Android build instructions.
