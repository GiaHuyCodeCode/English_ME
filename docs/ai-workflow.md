# AI-Assisted Engineering Workflow

**Mê English** was built through structured, human-directed AI-assisted development using **Claude Code** across **190+ merged pull requests** and verified with **550 automated backend tests** plus **190 frontend test files**.

## How Development Was Directed

Rather than ad-hoc code generation, development followed a disciplined multi-step loop:

1. **Scoped Specifications & Design First:** Every non-trivial feature began with clear requirements, explicit invariants (timezone handling, Flyway immutability, RBAC, WebSocket room state), and architectural decisions before implementation.
2. **Role-Separated Workflows:** Work was decomposed into focused specialist passes — requirements, architecture, PostgreSQL/Flyway migrations, Spring Boot backend, Next.js frontend, automated tests, and independent read-only code review.
3. **Mandatory Verification Gates:** Pull requests were backed by targeted unit/integration tests and build verification:
   - **Backend:** 65 test classes / 550 `@Test`, `@ParameterizedTest`, and `@RepeatedTest` cases (`mvn test`).
   - **Frontend:** 190 test files under `ENGLISHTRACKER_NEXTJS/src/` covering domain logic, SRS scheduling, fuzzy matching, speech recognition session guards, and UI behavior.
4. **Pull Request Hygiene:** Changes were isolated on feature branches, reviewed against project invariants, and merged via pull requests (197 commits referencing `#PR` in git history).

## Repository Cleanliness

Local agent prompts, skill libraries, worktrees, and execution logs are intentionally **excluded from version control** (via `.gitignore`) so the public repository stays focused on production code, tests, infrastructure, and concise engineering documentation.
