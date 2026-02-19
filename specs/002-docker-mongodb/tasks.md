# Tasks: Docker MongoDB Containerization

**Input**: Design documents from `/specs/002-docker-mongodb/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, quickstart.md

**Tests**: NO AUTOMATED TESTS per constitution. Quality ensured through code review and manual verification only.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Configuration files**: Project root directory
- **Scripts**: `mongo-init/` directory
- **Data**: `data/` directory (gitignored)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project structure and Docker prerequisites

- [X] T001 Verify Docker and Docker Compose are installed (document minimum versions)
- [X] T002 Create `mongo-init/` directory for MongoDB initialization scripts
- [X] T003 Create `data/` directory for MongoDB persistent storage with `.gitkeep`
- [X] T004 Update root `.gitignore` to exclude `/data/` directory from git

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Docker configuration that MUST be complete before user story implementation

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Create `docker-compose.yml` with MongoDB 7.0 service configuration
- [X] T006 [P] Create `.env.example` with MONGODB_PORT, MONGODB_DATABASE, and MONGODB_URI defaults
- [X] T007 [P] Create `.env` file from `.env.example` for local development

**Checkpoint**: Foundation ready - Docker Compose configuration complete

---

## Phase 3: User Story 1 - Start MongoDB with Docker (Priority: P1) 🎯 MVP

**Goal**: Developers can start MongoDB with a single command and connect within 30 seconds.

**Independent Verification**: Run `docker-compose up -d`, verify container starts, verify MongoDB accepts connections via mongosh within 30 seconds.

### Docker Configuration

- [X] T008 [US1] Add MongoDB service to `docker-compose.yml` with:
  - Image: mongo:7.0
  - Container name: kanban-mongodb
  - Port mapping using environment variable with default
  - Environment variables for database initialization
  - Named volume for data persistence

### Health & Monitoring

- [X] T009 [US1] Add Docker health check to MongoDB service using `mongosh --eval "db.adminCommand('ping')"`
- [X] T010 [US1] Configure health check parameters (interval: 10s, timeout: 5s, retries: 5, start_period: 40s)
- [X] T011 [US1] Define named Docker volume `mongo_data` with local driver

### Verification

- [X] T012 [US1] Test `docker-compose up -d` starts container successfully
- [X] T013 [US1] Verify MongoDB is accessible via `docker-compose ps` (shows healthy status)
- [X] T014 [US1] Verify connection via `docker-compose exec mongodb mongosh --eval "db.adminCommand('ping')"` returns `{ ok: 1 }`
- [X] T015 [US1] Verify startup time is under 30 seconds (manual timing check)

**Checkpoint**: User Story 1 (Start MongoDB) complete - single command startup working

---

## Phase 4: User Story 2 - Persistent Data Storage (Priority: P1) 🎯 MVP

**Goal**: Database data persists across container restarts using Docker volumes.

**Independent Verification**: Create data in MongoDB, stop container, start it again, verify data still exists.

### Volume Configuration

- [X] T016 [US2] Verify named volume `mongo_data` is properly configured in `docker-compose.yml`
- [X] T017 [US2] Ensure volume is mounted at `/data/db` in MongoDB container
- [X] T018 [US2] Test data persistence: Insert document, restart container, verify document exists
- [X] T019 [US2] Test volume survives `docker-compose down` and `docker-compose up`

### Data Integrity

- [X] T020 [US2] Create test data using `docker-compose exec mongodb mongosh --eval "db.test.insertOne({test: 'data'})"`
- [X] T021 [US2] Stop and remove container: `docker-compose down`
- [X] T022 [US2] Start container again: `docker-compose up -d`
- [X] T023 [US2] Verify data persistence: `docker-compose exec mongodb mongosh --eval "db.test.find()"` returns inserted document
- [X] T024 [US2] Document data backup/restore procedures in comments or README

**Checkpoint**: User Story 2 (Data Persistence) complete - data survives container restarts

---

## Phase 5: User Story 3 - Environment Configuration (Priority: P2)

**Goal**: Developers can customize port and database name via environment variables.

**Independent Verification**: Change port in .env file, restart container, verify application connects to new port.

### Environment Variable Support

- [X] T025 [US3] Verify `docker-compose.yml` uses `${MONGODB_PORT:-27017}` syntax for port configuration
- [X] T026 [US3] Verify `docker-compose.yml` uses `${MONGODB_DATABASE:-kanban-todo}` for database name
- [X] T027 [US3] Ensure MONGO_INITDB_DATABASE environment variable is passed to container

### Configuration Testing

- [X] T028 [US3] Test custom port configuration: Change MONGODB_PORT to 27018 in `.env`, restart container
- [X] T029 [US3] Verify MongoDB is accessible on custom port: `mongosh mongodb://localhost:27018/kanban-todo`
- [X] T030 [US3] Test custom database name: Change MONGODB_DATABASE to `test-db`, restart container
- [X] T031 [US3] Verify new database is created with custom name
- [X] T032 [US3] Update `.env.example` with clear comments explaining each variable

### Integration

- [X] T033 [US3] Verify application can connect using MONGODB_URI from environment (test with existing app if available)
- [X] T034 [US3] Document environment variable usage in project documentation

**Checkpoint**: User Story 3 (Environment Configuration) complete - configurable via .env file

---

## Phase 6: Additional Features & Polish

**Purpose**: Nice-to-have features and cross-cutting concerns

### Initialization Scripts Support

- [X] T035 [P] Create `mongo-init/` directory structure with README explaining its purpose
- [X] T036 [P] Configure `docker-compose.yml` to mount `mongo-init/` to `/docker-entrypoint-initdb.d` (read-only)
- [X] T037 [P] Create example seed script `mongo-init/seed-example.js` (optional, for documentation)
- [X] T038 Test initialization scripts run on first container start (only when data directory is empty)

### Documentation

- [X] T039 Update main `README.md` with Docker prerequisites and setup instructions
- [X] T040 Create or update `docker-compose.yml` with inline comments explaining each section
- [X] T041 Verify `.env.example` is comprehensive and well-documented

### Edge Case Handling

- [X] T042 Document troubleshooting steps for port conflicts in comments or README
- [X] T043 Document troubleshooting steps for insufficient disk space
- [X] T044 Document troubleshooting steps for memory constraints
- [X] T045 Document data reset procedure (`docker-compose down -v`) with warnings

### Verification & Testing

- [X] T046 Manual QA: Full setup from scratch on clean environment
- [X] T047 Verify `docker-compose up -d` completes successfully
- [X] T048 Verify `docker-compose ps` shows healthy status
- [X] T049 Verify application connectivity (if app is available)
- [X] T050 Verify data persistence across restarts
- [X] T051 Verify configuration changes take effect without code modifications

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - provides base configuration
- **User Story 1 (Phase 3)**: Depends on Foundational phase - basic MongoDB startup
- **User Story 2 (Phase 4)**: Depends on User Story 1 completion - requires working MongoDB to test persistence
- **User Story 3 (Phase 5)**: Depends on User Story 1 completion - builds on working MongoDB
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after User Story 1 - Requires working MongoDB to test persistence
- **User Story 3 (P2)**: Can start after User Story 1 - Builds on working MongoDB, independent of US2

### Parallel Opportunities

**Within Foundational Phase (Phase 2)**:
```bash
# These tasks can be done in parallel:
Task: "Create .env.example with environment variables"
Task: "Create .env file from .env.example"
```

**Within Polish Phase (Phase 6)**:
```bash
# Documentation tasks can be done in parallel:
Task: "Update main README.md with Docker instructions"
Task: "Create mongo-init/ directory structure with README"
Task: "Create example seed script"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Start MongoDB)
4. **STOP and VALIDATE**: Test basic MongoDB startup and connectivity
5. Deploy/demo if ready

**MVP delivers**: Single-command MongoDB startup with basic connectivity.

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → MongoDB starts successfully → **MVP Checkpoint 1**
3. Add User Story 2 → Data persistence working → **MVP Checkpoint 2**
4. Add User Story 3 → Configuration working
5. Polish phase → Production-ready documentation

### Full Implementation

1. Complete all phases sequentially
2. Test on multiple platforms if possible (macOS, Windows, Linux)
3. Update all documentation
4. Verify edge cases are handled

---

## Summary

- **Total Tasks**: 51
- **User Story 1**: 8 tasks (Start MongoDB - MVP)
- **User Story 2**: 9 tasks (Data Persistence)
- **User Story 3**: 10 tasks (Environment Configuration)
- **Setup/Foundation**: 7 tasks
- **Polish**: 17 tasks

**MVP Scope**: Tasks T001-T015 (Setup through User Story 1) = 15 tasks

**Suggested Next Action**: Begin with Phase 1 (Setup) tasks T001-T004.
