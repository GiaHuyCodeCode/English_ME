# Mê English

**Mê English** is a full-stack web platform for small English classes (8–10 students), combining daily assignments, progress tracking, spaced-repetition vocabulary review, real-time multiplayer WebSocket games, and AI feedback on writing and speaking with Gemini.

- **Live Demo:** https://englishtracker-tau.vercel.app
- **Author:** Huynh Gia Huy — [GitHub](https://github.com/GiaHuyCodeCode) · [LinkedIn](https://linkedin.com/in/gia-huy-4a7752339)

---

## Product Demo

<p align="center">
  <img src="docs/media/me-english-trailer-v4.gif" alt="Mê English — Cinema Launch Trailer" width="820" />
</p>

<p align="center">
  <a href="docs/media/me-english-trailer-v4.mp4">Watch full HD launch trailer (1440×900 · 30fps · MP4)</a>
</p>

## Screenshots

### Gameplay, Gacha & Real-Time Multiplayer

| Boss Battle — Cinematic Ulti & IPA Feedback | 3-in-1 Max-Level 3D Drift (`Kart · Boat · Sky Plane`) |
|---|---|
| ![Boss Battle Cinematic Ulti](docs/media/07-boss-battle-ulti.png) | ![3-in-1 Max-Level 3D Drift](docs/media/09-3d-racing.png) |

| Gacha Chest Opening → Hero Stage Reveal | Overall Chest (`46/150` Golden Legendary Cards) |
|---|---|
| ![Hero Stage Reveal](docs/media/13-gacha-hero-stage.png) | ![Overall Chest](docs/media/14-gacha-overall-chest.png) |

| Audition 3D Dance Stage | Real-Time PvP Arena (`/ws/pvp`) |
|---|---|
| ![Audition 3D Dance](docs/media/08-audition-dance.png) | ![PvP Arena](docs/media/04-pvp-arena.png) |

| Gacha Altar (`Tế Đàn` · Pity Bar & Chests) | 3D Hero Collection & Form I–IV Evolution |
|---|---|
| ![Gacha Altar](docs/media/05-rewards-collection.png) | ![Hero Evolution](docs/media/10-hero-evolution.png) |

### Core Learning & Teacher Admin Command Center

| Student Hub & Daily Streaks | 5-Stage Spaced Repetition (`1–3–7–14–30 days`) |
|---|---|
| ![Student Hub](docs/media/01-student-hub.png) | ![Spaced Repetition](docs/media/03-spaced-repetition.png) |

| Admin Analytics (6-Skill Radar & Class Listening Errors) | Admin Live Game Tuning (`Hero 3D 60 FPS` & `Cinematic`) |
|---|---|
| ![Admin Analytics](docs/media/11-admin-analytics.png) | ![Admin Battle Tuning](docs/media/12-admin-battle-tuning.png) |

| Interactive Flashcards & Browser TTS | Architecture & Engineering Proof |
|---|---|
| ![Flashcard Practice](docs/media/02-flashcard-practice.png) | ![Architecture and Metrics](docs/media/06-architecture-metrics.png) |

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser / Mobile PWA"] --> Next["Next.js 14 App Router\n(UI + BFF Proxy)"]
    Next -->|"REST /api/*\n(HttpOnly JWT Cookie)"| Spring["Spring Boot 3 API\n(Java 21 + Security)"]
    Browser -->|"WebSocket /ws/pvp\n(via Next.js rewrite)"| Spring
    Spring --> PG["PostgreSQL 16\n(Flyway Versioned)"]
    Spring --> Storage["Docker Volumes\n(PDFs & Images)"]
    Spring --> Gemini["Google Gemini API\n(Writing & Speaking Feedback)"]
```

See [docs/architecture.md](docs/architecture.md) for the full design breakdown.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 21, Spring Boot 3.3.6 (Web, Data JPA, Security, Validation, Actuator, WebSocket), JJWT, Maven |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript 5, Tailwind CSS, **Three.js / React Three Fiber**, Framer Motion, Recharts |
| **Database** | PostgreSQL 16, Flyway versioned migrations (`db/migration` + language-specific `db/migration-en`) |
| **AI & Audio** | Google Gemini API (writing & speaking feedback), browser-side TTS (`onnxruntime-web`, `phonemizer`), Web Speech API |
| **Infrastructure** | Docker multi-stage builds (Java **AppCDS `app.jsa`** startup optimization, Next.js `standalone`), Docker Compose, Vercel |

---

## Key Features & System Capabilities

### 1. Core Learning Engine & AI Feedback
- **8 Structured Exercise Types:** Vocabulary, Multiple Choice, Vocabulary in Context, Sentence Rewrite, Dictation, Shadowing, Grammar (PDF), and Spaced Repetition.
- **5-Stage Spaced Repetition (`1–3–7–14–30 days`):** Automatic scheduling of review decks by class cadence or individualized late-joiner catch-up tracks.
- **Instant Grading & Diagnostics:** 80% Levenshtein fuzzy matching for recall exercises, exact word-by-word alignment for dictation, instant IPA phonetics, synonyms/collocations, personal mistake bank, and listening-error notebook.
- **Google Gemini AI Feedback:** Automated feedback on student writing and speaking tasks with configurable OpenAI-compatible fallback keys (`AI_FALLBACK_*`).
- **Browser-Side Neural TTS & Speech Recognition:** Synthesizes clean audio directly in the teacher's browser using **Kokoro-82M** (`onnxruntime-web` + `phonemizer`), paired with Web Speech API (`SpeechSynthesis` and session-guarded `SpeechRecognition`).

### 2. Real-Time 3D Games, Gacha & Classroom Retention
- **Cinematic Boss Battles (`Simple / Normal / Cinematic`):** Answering vocabulary charges **60 FPS 3D voxel heroes**, triggering anime ultimate cut-ins, shockwave VFX, and combo streaks.
- **3D WebGL Transforming Racing (`Road → Water → Sky`):** Real-time 3D racing across 9 stage themes (`coast`, `forest`, `snow`) where vehicles transform from **Kart → Boat → Sky Plane** (`Streak 9+`) with drift boosts, golden shields, barrel rolls/loops/helix stunts, and wingtip smoke trails.
- **Audition 3D Dance Stage:** Rhythm-based vocabulary battles featuring animated 3D hero dances under spotlight stages.
- **Real-Time Multiplayer Arena (`/ws/pvp`):** Low-latency WebSocket rooms supporting **1v1 Duels**, **Audition** (up to 6 players), and **Racing** (up to 4 players) via random matchmaking or 4-letter room codes, plus offline solo practice against bots and **Ghost Runner** classmate pace tracking.
- **Gacha Altar (`Tế Đàn`) & Form I–IV Evolution:** **150 collectible heroes** across 3 chest types (standard, guaranteed-new, themed), transparent pity bar (guaranteed Legendary at 10 pulls), `+60 MP` duplicate conversion, **Form `I → IV` progression** (`100 / 400 / 1,000 MP`), **20 weapon archetypes**, **14 elemental auras**, ghost blades, energy blades, and 12 companions.

### 3. Teacher Admin Command Center (`/teacher/*`)
- **Class Analytics & Error Heatmaps:** 6-skill average radar, weekly score trends, study-time & submission-hour distributions, common class mistakes, and listening-error breakdown (short words, omitted words, word endings, top 10 missed words).
- **Content & Assignment Studio:** Builders for all 8 exercise types, YouTube & JSON batch lesson importers, PDF grammar uploads, and a dedicated writing grading dialog.
- **Live Game Economy & Classroom Tuning:** Real-time admin controls for auto-advance pacing, automatic SRS publishing, per-student SRS tracks, global class arena gate & ghost opponent pace (`8–15s/word`), **Hero 3D / Cinematic battle tuning**, Gacha settings & test coin tools, and student PIN management.

### 4. Security, Performance & Production Engineering
- **Stateless Auth & RBAC:** Layered Spring Boot 3 REST & WebSocket API with **JWT stored in `HttpOnly` cookies**, BCrypt-hashed credentials (`admin` password + `student` PIN), teacher lock screen, `open-in-view: false`, and `ddl-auto: validate`.
- **Multi-Language Stack Ready:** Flyway-versioned PostgreSQL 16 migrations (`db/migration` + language-specific `db/migration-en`) supporting isolated `en`, `zh`, and `ja` deployments from one repository.
- **Production Packaging & Mobile PWA:** Multi-stage Java 21 Docker build with **AppCDS (`app.jsa`)** startup optimization, Next.js `standalone` container, responsive desktop & mobile PWA (`390px–430px`), and GitHub Actions CI.

---

## Repository Structure

```text
ME_English/
├── ENGLISHTRACKER_BACKEND/   # Java 21 + Spring Boot 3 REST & WebSocket API, Flyway, 550 tests
├── ENGLISHTRACKER_NEXTJS/    # Next.js 14 App Router UI & BFF proxy, 190 test files
├── docs/
│   ├── architecture.md       # System design & architectural decisions
│   ├── ai-workflow.md        # Structured AI-assisted engineering workflow
│   └── vi/                   # Vietnamese operator & deployment guides
├── .github/workflows/        # GitHub Actions workflows
├── .env.example              # Environment variable template (no secrets)
├── docker-compose.yml        # Full-stack local/self-hosted orchestration
├── LICENSE                   # MIT License
└── README.md
```

---

## Engineering & Testing Highlights

- **190+ merged pull requests** (1,174 total commits, 197 commits referencing `#PR`).
- **550 automated backend tests** across 65 test classes (`@Test`, `@ParameterizedTest`, `@RepeatedTest`).
- **190 frontend test files** under `ENGLISHTRACKER_NEXTJS/src/`.
- **AI-Assisted Workflow:** Built with structured, human-directed **Claude Code** workflows (specification-first, role-separated reviews, and verification gates). See [docs/ai-workflow.md](docs/ai-workflow.md).

---

## Quick Start (Docker Compose)

1. Copy the environment template and set your own secrets:
   ```bash
   cp .env.example .env
   ```
   Make sure to set `APP_SEED_ADMIN_PASSWORD`, `JWT_SECRET`, and `POSTGRES_PASSWORD`.

2. Start PostgreSQL, Spring Boot, and Next.js:
   ```bash
   docker compose up --build -d
   ```

3. Open the app:
   - Frontend: `http://localhost:3000`
   - Backend health check: `http://localhost:8080/actuator/health`

## Running Backend Tests

```bash
cd ENGLISHTRACKER_BACKEND
mvn test
```

## License

Licensed under the [MIT License](LICENSE).
