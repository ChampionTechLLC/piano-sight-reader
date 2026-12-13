# Piano Sight Reader

Local single-note sight-reading trainer with an on-screen 88-key piano, bass/treble notation (including ledger lines and accidentals), streak tracking, and IndexedDB history.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Features

- One random note at a time on a staff (treble or bass)
- Full digital piano for answers
- Optional Web MIDI keyboard input
- Accuracy + response time stored in a local IndexedDB database
- Stats view with per-note averages and recent attempts
- Current streak display
- No accounts or profiles

## Project layout

```
src/
  core/      # Domain logic: pitches, challenges, trainer engine
  input/     # Digital piano + MIDI providers (swappable)
  db/        # Dexie / IndexedDB persistence
  components/
  hooks/
```

Designed so multi-note challenges and richer MIDI workflows can plug into the same input and engine interfaces later.
