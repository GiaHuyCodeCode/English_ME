# Architecture Overview

**Mê English** is a full-stack web platform for small English classes (8–10 students) featuring assignments, progress tracking, spaced-repetition vocabulary review, real-time multiplayer WebSocket games, and Gemini-powered AI feedback on writing and speaking.

## System Architecture

```mermaid
flowchart LR
    Browser["Browser / Mobile PWA"] --> Next["Next.js 14 App Router\n(BFF Proxy + UI)"]
    Next -->|"REST /api/*\n(HttpOnly JWT Cookie)"| Spring["Spring Boot 3 API\n(Java 21 + Security)"]
    Browser -->|"WebSocket /ws/pvp\n(via Next.js rewrite)"| Spring
    Spring --> PG["PostgreSQL 16\n(Flyway Versioned)"]
    Spring --> Storage["Docker Volumes\n(PDFs & Images)"]
    Spring --> Gemini["Google Gemini API\n(Writing & Speaking Feedback)"]
```

## Key Architectural Decisions

1. **Single Source of Truth (PostgreSQL 16 + Flyway):**
   - All domain state (users, assignments, submissions, vocabulary decks, SRS progress, game rooms, error logs) lives in PostgreSQL 16 managed through Spring Data JPA with `spring.jpa.open-in-view: false` and `ddl-auto: validate`.
   - Schema changes are strictly versioned with Flyway (`db/migration` + language-specific `db/migration-en`), enabling isolated multi-language stacks (`en`, `zh`, `ja`) from the same codebase.

2. **BFF Proxy & Cookie-Based Auth:**
   - Next.js 14 App Router acts as a Backend-for-Frontend (BFF) layer (`src/app/api/*`).
   - Authentication uses stateless JWT tokens stored in `HttpOnly` cookies, with BCrypt-hashed credentials for role-based access (`admin` teacher account and `student` PIN accounts).

3. **Real-Time Multiplayer over WebSocket:**
   - Multiplayer vocabulary duels and classroom challenges run over WebSocket (`/ws/pvp`), rewritten cleanly through `next.config.mjs` to the Spring Boot backend (`BACKEND_INTERNAL_URL`).

4. **AI Feedback & Browser-Side TTS:**
   - Writing and speaking submissions are evaluated via Google Gemini with configurable fallback keys.
   - Listening exercises synthesize audio locally in the teacher's browser using `onnxruntime-web` and `phonemizer` (`scripts/copy-tts-assets.mjs` runs automatically on `predev`/`prebuild`).

5. **Production-Minded Docker Packaging:**
   - Backend uses a multi-stage Java 21 Alpine image with an unpacked JAR and **AppCDS training run (`app.jsa`)** to reduce container startup time.
   - Frontend uses Next.js `output: 'standalone'` in a minimal Node 20 Alpine image.

## Operator Guides (Vietnamese)

- [Multi-language stack deployment guide](./vi/HUONG_DAN_SERVER_NGON_NGU.md)
- [Enabling Gemini AI feedback](./vi/HUONG_DAN_BAT_AI.md)
