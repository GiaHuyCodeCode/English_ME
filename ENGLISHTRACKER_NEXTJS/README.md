# Mê English — Frontend (`ENGLISHTRACKER_NEXTJS`)

Next.js 14 App Router frontend and Backend-for-Frontend (BFF) proxy for **Mê English**, a learning platform built for small English classes (8–10 students).

## Tech Stack

- **Next.js 14** (App Router, `output: 'standalone'`), **React 18**, **TypeScript 5**
- **Tailwind CSS**, **Radix/Base UI primitives**, **Lucide Icons**, **Framer Motion**, **Recharts**
- **Real-time WebSocket** client (`/ws/pvp` proxied via `next.config.mjs`)
- **Browser-side TTS** (`onnxruntime-web` + `phonemizer`, assets copied automatically by `scripts/copy-tts-assets.mjs` during `predev` and `prebuild`)
- **Web Speech API** (`SpeechSynthesis` & `SpeechRecognition` with session guards)

## Key Features

- **Role-based portals:** Dedicated Teacher dashboard (`/teacher/*`) and Student learning hub (`/student/*`) backed by `HttpOnly` JWT cookies.
- **8 Exercise Types:** Vocabulary, Multiple Choice, Vocabulary in Context, Sentence Rewrite, Dictation, Shadowing, Grammar (PDF), and 5-stage Spaced Repetition (`1–3–7–14–30 days`).
- **Interactive Classroom Games:** Real-time multiplayer vocabulary duels and classroom modes over WebSocket.
- **AI Feedback:** Writing and speaking feedback powered by Gemini through the Spring Boot backend.
- **Mobile & PWA Ready:** Designed for both desktop and mobile (`390px–430px`) with standalone PWA support.

## Development

```bash
npm install
npm run dev
```

For full-stack startup with PostgreSQL and Spring Boot, run `docker compose up --build -d` from the repository root.

## Testing & Build

```bash
npm run build
```

This directory contains **190 test files** under `src/`. See the root [README.md](../README.md) and [docs/architecture.md](../docs/architecture.md) for the full system overview.
