# Mê English — Backend (`ENGLISHTRACKER_BACKEND`)

Spring Boot 3 REST API and WebSocket server powering **Mê English**, a learning platform for small English classes (8–10 students).

## Tech Stack

- **Java 21** + **Spring Boot 3.3.6** (Web, Data JPA, Security, Validation, Actuator, WebSocket)
- **PostgreSQL 16** with **Flyway** versioned migrations (`db/migration` and language-specific `db/migration-en`)
- **Stateless JWT authentication** with role-based access control (`admin` password and `student` PIN hashed with BCrypt)
- **Gemini AI integration** for writing and speaking feedback (configurable with fallback keys)
- **Docker multi-stage build** with Java **AppCDS** (`app.jsa`) training run for faster container startup
- **Media storage** via Docker volumes (`/app/storage/pdfs`, `/app/storage/images`)

## Configuration & Seeded Accounts

All credentials are supplied via environment variables (see the root `.env.example`):

- **Teacher (`admin`):** Password is required via `APP_SEED_ADMIN_PASSWORD` (no hardcoded default). Can be changed in the dashboard.
- **Students (sample accounts):** Seeded with anonymized placeholder accounts for local setup. The initial student PIN is configured via `APP_SEED_STUDENT_PIN` and can be reset per student from the Teacher Dashboard.

> Never commit real student names, PINs, or production secrets.

## Running Locally

From the repository root:

```bash
docker compose up --build -d
```

- Health check: `http://localhost:8080/actuator/health`
- Frontend: `http://localhost:3000`

## Testing

The backend includes **65 test classes / 550 automated tests** (`@Test`, `@ParameterizedTest`, `@RepeatedTest`):

```bash
mvn test
```

## Operational Scripts

- `scripts/verify-migrations.sh` — Validates Flyway migration sequencing and cleanliness.
- `scripts/pvp-smoke.mjs` — Smoke tests the real-time WebSocket PvP flow.
