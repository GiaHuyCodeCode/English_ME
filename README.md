# Mê English

**Mê English** is a full-stack web platform for small English classes (8–10 students), combining daily assignments, progress tracking, spaced-repetition vocabulary review, real-time multiplayer WebSocket games, and AI feedback on writing and speaking with Gemini.

- **Live Demo:** https://englishtracker-tau.vercel.app
- **Author:** Huynh Gia Huy — [GitHub](https://github.com/GiaHuyCodeCode) · [LinkedIn](https://linkedin.com/in/gia-huy-4a7752339)

---

## Product Demo

<p align="center">
  <img src="docs/media/me-english-demo.gif" alt="Mê English — Product Demo" width="840" />
</p>

<p align="center">
  <a href="docs/media/me-english-demo.mp4">Watch full HD demo video (1440×900 · 30fps · MP4)</a>
</p>

## Screenshots

| Student Hub | Interactive Flashcards |
|---|---|
| ![Student Hub](docs/media/01-student-hub.png) | ![Flashcard Practice](docs/media/02-flashcard-practice.png) |

| 5-Stage Spaced Repetition | Real-Time PvP Arena (WebSocket) |
|---|---|
| ![Spaced Repetition](docs/media/03-spaced-repetition.png) | ![PvP Arena](docs/media/04-pvp-arena.png) |

| Rewards & Hero Collection | Architecture & Engineering Proof |
|---|---|
| ![Rewards Collection](docs/media/05-rewards-collection.png) | ![Architecture and Metrics](docs/media/06-architecture-metrics.png) |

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
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript 5, Tailwind CSS, Framer Motion, Recharts |
| **Database** | PostgreSQL 16, Flyway versioned migrations (`db/migration` + language-specific `db/migration-en`) |
| **AI & Audio** | Google Gemini API (writing & speaking feedback), browser-side TTS (`onnxruntime-web`, `phonemizer`), Web Speech API |
| **Infrastructure** | Docker multi-stage builds (Java **AppCDS `app.jsa`** startup optimization, Next.js `standalone`), Docker Compose, Vercel |

---

## Key Features

- **Structured Learning Platform:** Role-based portals for teachers and students covering **8 exercise types** (vocabulary, multiple choice, vocabulary in context, sentence rewrite, dictation, shadowing, PDF grammar, and 5-stage spaced repetition `1–3–7–14–30 days`).
- **Secure Layered Backend:** Spring Boot REST API with stateless **JWT authentication**, BCrypt credential hashing, role-based access control (`admin` & `student`), `open-in-view: false`, and `ddl-auto: validate`.
- **Real-Time Multiplayer Games:** Low-latency WebSocket vocabulary duels and classroom game modes (`/ws/pvp`).
- **Gemini AI Feedback:** Automated feedback for writing and speaking exercises with configurable API key fallback support.
- **Multi-Language Stack Ready:** Isolated Docker/Flyway configuration supporting multiple language instances from one repository.

---

## Repository Structure

```text
English_ME/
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
