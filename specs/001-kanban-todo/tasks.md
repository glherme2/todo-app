# Tasks: Kanban Todo Application

**Input**: Design documents from `/specs/001-kanban-todo/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), data-model.md, contracts/, research.md

**Tests**: NO AUTOMATED TESTS per constitution. Quality ensured through code review and manual verification only. Test-related sections in this template are for reference only and MUST be removed when generating actual task files.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US0, US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `src/` at repository root
- Paths shown below assume Next.js App Router structure

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize Next.js 14+ project with TypeScript in root directory
- [X] T002 [P] Install Tailwind CSS and configure tailwind.config.ts with custom theme colors
- [X] T003 [P] Install required dependencies: mongoose, bcryptjs, jsonwebtoken
- [X] T004 [P] Create environment variables template (.env.local.example) with MONGODB_URI and JWT_SECRET
- [X] T005 Create src/ directory structure per implementation plan (app/, components/, lib/, context/, models/, hooks/)
- [X] T006 Configure Next.js app/layout.tsx with HTML5 doctype and base metadata
- [X] T007 Create src/app/globals.css with Tailwind directives and base styles

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T008 Create MongoDB connection utility in src/lib/db.ts with connection pooling
- [X] T009 [P] Create authentication utilities in src/lib/auth.ts (JWT sign/verify, bcrypt hash/compare)
- [X] T010 Create src/lib/utils.ts with common helper functions (cn utility for Tailwind, validation helpers)
- [X] T011 Create base UI components in src/components/ui/:
  - [X] T011a [P] Button.tsx with variants (primary, secondary, danger)
  - [X] T011b [P] Input.tsx with label and error states
  - [X] T011c [P] Card.tsx container component
  - [X] T011d [P] Modal.tsx dialog component

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 0 - User Authentication (Priority: P0) 🎯 PREREQUISITE

**Goal**: Users can register, login, and logout. Authentication required for all other functionality.

**Independent Verification**: Register a new account, logout, login with same credentials, verify protected routes redirect unauthenticated users.

### Models

- [X] T012 [P] [US0] Create User Mongoose model in src/models/User.ts with email, passwordHash, theme fields

### API Routes

- [X] T013 [US0] Implement POST /api/auth/register route in src/app/api/auth/register/route.ts
- [X] T014 [US0] Implement POST /api/auth/login route in src/app/api/auth/login/route.ts with session cookie
- [X] T015 [US0] Implement POST /api/auth/logout route in src/app/api/auth/logout/route.ts with cookie clearing

### Context & State

- [X] T016 [US0] Create AuthContext in src/context/AuthContext.tsx with login/logout/register actions
- [X] T017 [US0] Create useAuth hook in src/hooks/useAuth.ts

### Components

- [X] T018 [P] [US0] Create LoginForm component in src/components/auth/LoginForm.tsx
- [X] T019 [P] [US0] Create RegisterForm component in src/components/auth/RegisterForm.tsx

### Pages

- [X] T020 [US0] Create login page in src/app/login/page.tsx
- [X] T021 [US0] Create register page in src/app/register/page.tsx
- [X] T022 [US0] Create authentication middleware/guard for protected routes in src/middleware.ts

**Checkpoint**: User Story 0 (Authentication) complete - users can register, login, logout. All subsequent stories depend on this.

---

## Phase 4: User Story 1 - Create and Manage Projects (Priority: P1) 🎯 MVP

**Goal**: Users can create projects and view them in a sidebar. Projects organize all tasks.

**Independent Verification**: Create "Website Redesign" project, verify it appears in sidebar, create "Marketing Campaign", switch between them.

### Models

- [ ] T023 [P] [US1] Create Project Mongoose model in src/models/Project.ts with name, description, userId fields

### API Routes

- [ ] T024 [US1] Implement GET /api/projects route in src/app/api/projects/route.ts (list user's projects)
- [ ] T025 [US1] Implement POST /api/projects route in src/app/api/projects/route.ts (create project)
- [ ] T026 [US1] Implement GET /api/projects/[id]/route.ts (get single project)
- [ ] T027 [US1] Implement PUT /api/projects/[id]/route.ts (update project)
- [ ] T028 [US1] Implement DELETE /api/projects/[id]/route.ts (delete project with cascade)

### Context & State

- [ ] T029 [US1] Create ProjectContext in src/context/ProjectContext.tsx with CRUD operations
- [ ] T030 [US1] Create useProjects hook in src/hooks/useProjects.ts

### Components

- [ ] T031 [P] [US1] Create Sidebar component in src/components/layout/Sidebar.tsx with project list
- [ ] T032 [P] [US1] Create ProjectList component in src/components/layout/ProjectList.tsx
- [ ] T033 [P] [US1] Create ProjectCard component in src/components/layout/ProjectCard.tsx
- [ ] T034 [P] [US1] Create CreateProjectModal component in src/components/layout/CreateProjectModal.tsx
- [ ] T035 [P] [US1] Create Header component in src/components/layout/Header.tsx with logout button

### Pages

- [ ] T036 [US1] Create main layout with Sidebar in src/app/layout.tsx (update existing)
- [ ] T037 [US1] Create projects page in src/app/projects/page.tsx (redirects to first project)
- [ ] T038 [US1] Create project detail page in src/app/projects/[id]/page.tsx

**Checkpoint**: User Story 1 (Projects) complete - users can create, view, switch, edit, delete projects.

---

## Phase 5: User Story 2 - Manage Tasks via Kanban Board (Priority: P1) 🎯 MVP

**Goal**: Users can create tasks and move them between Kanban columns (Backlog, Todo, In Progress, Review, Completed).

**Independent Verification**: Create 3 tasks, move from Backlog to In Progress, edit task details, delete task.

### Models

- [ ] T039 [P] [US2] Create Task Mongoose model in src/models/Task.ts with title, description, status, priority, projectId fields

### API Routes

- [ ] T040 [US2] Implement GET /api/tasks/route.ts with filtering (projectId, status, priority)
- [ ] T041 [US2] Implement POST /api/tasks/route.ts (create task)
- [ ] T042 [US2] Implement PUT /api/tasks/[id]/route.ts (update task including status changes)
- [ ] T043 [US2] Implement DELETE /api/tasks/[id]/route.ts (delete task)

### Context & State

- [ ] T044 [US2] Create TaskContext in src/context/TaskContext.tsx with task operations
- [ ] T045 [US2] Create useTasks hook in src/hooks/useTasks.ts

### Components

- [ ] T046 [P] [US2] Create KanbanBoard component in src/components/kanban/KanbanBoard.tsx
- [ ] T047 [P] [US2] Create KanbanColumn component in src/components/kanban/KanbanColumn.tsx
- [ ] T048 [P] [US2] Create KanbanTask component in src/components/kanban/KanbanTask.tsx with HTML5 drag-and-drop
- [ ] T049 [P] [US2] Create AddTaskModal component in src/components/kanban/AddTaskModal.tsx
- [ ] T050 [P] [US2] Create EditTaskModal component in src/components/kanban/EditTaskModal.tsx
- [ ] T051 [P] [US2] Create DeleteConfirmationModal component in src/components/ui/DeleteConfirmationModal.tsx (reusable)

### Integration

- [ ] T052 [US2] Integrate KanbanBoard into project detail page src/app/projects/[id]/page.tsx
- [ ] T053 [US2] Implement drag-and-drop handlers for moving tasks between columns
- [ ] T054 [US2] Add task count display per column in KanbanColumn

**Checkpoint**: User Story 2 (Tasks/Kanban) complete - full Kanban board functionality working.

---

## Phase 6: User Story 3 - Switch to List View with Filters (Priority: P2)

**Goal**: Users can toggle between Kanban and List views with filtering and search capabilities.

**Independent Verification**: Create 10+ tasks, switch to list view, filter by status, search by title, return to Kanban.

### API Routes

- [ ] T055 [US3] Update GET /api/tasks/route.ts to support search query parameter (text search)

### Components

- [ ] T056 [P] [US3] Create ListView component in src/components/list/ListView.tsx
- [ ] T057 [P] [US3] Create TaskListItem component in src/components/list/TaskListItem.tsx
- [ ] T058 [P] [US3] Create FilterBar component in src/components/list/FilterBar.tsx with status, priority filters
- [ ] T059 [P] [US3] Create SearchInput component in src/components/list/SearchInput.tsx
- [ ] T060 [P] [US3] Create ViewToggle component in src/components/layout/ViewToggle.tsx (Kanban/List switch)

### Integration

- [ ] T061 [US3] Integrate ListView and view toggle into project detail page
- [ ] T062 [US3] Implement filter state management with URL query parameters
- [ ] T063 [US3] Connect search input to API with debouncing

**Checkpoint**: User Story 3 (List View) complete - users can switch views and filter tasks.

---

## Phase 7: User Story 4 - Theme Switching (Priority: P3)

**Goal**: Users can switch between light and dark themes. Theme persists across sessions.

**Independent Verification**: Switch to dark theme, refresh page, verify dark theme persists. Check all UI elements.

### API Routes

- [ ] T064 [US4] Implement GET /api/user/profile/route.ts (get current user)
- [ ] T065 [US4] Implement PUT /api/user/theme/route.ts (update theme preference)

### Context & State

- [ ] T066 [US4] Create ThemeContext in src/context/ThemeContext.tsx with theme state and toggle
- [ ] T067 [US4] Create useTheme hook in src/hooks/useTheme.ts

### Components

- [ ] T068 [P] [US4] Create ThemeToggle component in src/components/layout/ThemeToggle.tsx

### Styling

- [ ] T069 [US4] Update tailwind.config.ts with dark mode configuration (class strategy)
- [ ] T070 [US4] Update src/app/globals.css with CSS custom properties for light/dark themes
- [ ] T071 [US4] Wrap application with ThemeProvider in src/app/layout.tsx
- [ ] T072 [US4] Add dark: variants to all Tailwind classes in existing components

**Checkpoint**: User Story 4 (Theme) complete - theme switching and persistence working.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T073 [P] Responsive design audit - verify mobile (320px), tablet (768px), desktop (1920px) layouts
- [ ] T074 [P] Add loading states and skeletons for all async operations
- [ ] T075 Add error boundaries for graceful error handling
- [ ] T076 [P] Implement form validation with user-friendly error messages
- [ ] T077 [P] Add empty states for projects list and task columns
- [ ] T078 Optimize MongoDB indexes and query performance
- [ ] T079 Security audit - verify auth on all protected routes, data isolation
- [ ] T080 Manual QA checklist verification (see quickstart.md)
- [ ] T081 Create README.md with setup and run instructions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 0 (Phase 3)**: Depends on Foundational phase - BLOCKS all other user stories (authentication prerequisite)
- **User Story 1 (Phase 4)**: Depends on User Story 0 completion
- **User Story 2 (Phase 5)**: Depends on User Story 1 completion (needs projects to create tasks in)
- **User Story 3 (Phase 6)**: Depends on User Story 2 completion (needs tasks to filter)
- **User Story 4 (Phase 7)**: Depends on User Story 0 completion - can run in parallel with US1-US3
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 0 (P0)**: Can start after Foundational (Phase 2) - No dependencies on other stories, but blocks all others
- **User Story 1 (P1)**: Can start after User Story 0 - Creates foundation for tasks
- **User Story 2 (P1)**: Can start after User Story 1 - Requires projects to contain tasks
- **User Story 3 (P2)**: Can start after User Story 2 - Requires tasks to filter and display
- **User Story 4 (P3)**: Can start after User Story 0 - Independent of projects/tasks

### Parallel Opportunities

**Within Phase 2 (Foundational)**:
```bash
# All models can be created in parallel:
Task: "Create User Mongoose model in src/models/User.ts"
Task: "Create Project Mongoose model in src/models/Project.ts"
Task: "Create Task Mongoose model in src/models/Task.ts"

# All UI base components can be created in parallel:
Task: "Create Button component in src/components/ui/Button.tsx"
Task: "Create Input component in src/components/ui/Input.tsx"
Task: "Create Card component in src/components/ui/Card.tsx"
Task: "Create Modal component in src/components/ui/Modal.tsx"
```

**Within User Story 0 (Authentication)**:
```bash
# Forms can be developed in parallel:
Task: "Create LoginForm component in src/components/auth/LoginForm.tsx"
Task: "Create RegisterForm component in src/components/auth/RegisterForm.tsx"
```

**Within User Story 1 (Projects)**:
```bash
# Sidebar components can be developed in parallel:
Task: "Create Sidebar component in src/components/layout/Sidebar.tsx"
Task: "Create ProjectCard component in src/components/layout/ProjectCard.tsx"
Task: "Create Header component in src/components/layout/Header.tsx"
```

**Within User Story 2 (Tasks)**:
```bash
# Kanban components can be developed in parallel:
Task: "Create KanbanBoard component in src/components/kanban/KanbanBoard.tsx"
Task: "Create KanbanColumn component in src/components/kanban/KanbanColumn.tsx"
Task: "Create KanbanTask component in src/components/kanban/KanbanTask.tsx"
```

**Within User Story 3 (List View)**:
```bash
# List components can be developed in parallel:
Task: "Create ListView component in src/components/list/ListView.tsx"
Task: "Create TaskListItem component in src/components/list/TaskListItem.tsx"
Task: "Create FilterBar component in src/components/list/FilterBar.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 0-2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 0 (Authentication)
4. Complete Phase 4: User Story 1 (Projects)
5. Complete Phase 5: User Story 2 (Tasks/Kanban)
6. **STOP and VALIDATE**: Test complete MVP (auth + projects + tasks)
7. Deploy/demo if ready

**MVP delivers**: Full authentication, project management, and Kanban board functionality.

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 0 → Authentication working
3. Add User Story 1 → Projects working → **MVP Checkpoint 1**
4. Add User Story 2 → Kanban working → **MVP Complete!**
5. Add User Story 3 → List view + filters
6. Add User Story 4 → Theme switching
7. Polish phase → Production ready

### Parallel Team Strategy

With multiple developers after Foundational phase:

1. **Phase 3 (US0)**: Developer A - Authentication
2. **Phase 4 (US1)**: Developer B - Projects (waits for US0)
3. **Phase 5 (US2)**: Developer C - Tasks (waits for US1)
4. **Phase 6 (US3)**: Developer D - List view (waits for US2)
5. **Phase 7 (US4)**: Developer E - Theme (can start after US0)

Or for faster MVP:
- Developer A: Backend API routes (US0, US1, US2)
- Developer B: Frontend components and contexts (US0, US1, US2)

---

## Summary

- **Total Tasks**: 81
- **User Story 0**: 11 tasks (Authentication prerequisite)
- **User Story 1**: 17 tasks (Projects - MVP)
- **User Story 2**: 16 tasks (Tasks/Kanban - MVP)
- **User Story 3**: 8 tasks (List view)
- **User Story 4**: 9 tasks (Theme)
- **Setup/Foundation**: 11 tasks
- **Polish**: 9 tasks

**MVP Scope**: Tasks T001-T052 (Setup through User Story 2) = 52 tasks

**Suggested Next Action**: Begin with Phase 1 (Setup) tasks T001-T007.
