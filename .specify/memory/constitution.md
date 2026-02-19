<!--
SYNC IMPACT REPORT
Version Change: 0.0.0 → 1.0.0 (initial constitution)
Modified Principles: N/A (new constitution)
Added Sections: All sections (initial creation)
Removed Sections: N/A
Templates Requiring Updates: ✅ None (fresh constitution)
Follow-up TODOs: None
-->

# Todo App Constitution

## Core Principles

### I. Clean Code
Every line of code must be readable, maintainable, and intentional. Functions MUST be small and single-purpose. Variable names MUST describe intent, not implementation. Comments MUST explain why, not what. Duplication MUST be eliminated through abstraction. Code smells (long methods, deep nesting, excessive parameters) MUST be refactored immediately.

**Rationale**: Readable code reduces cognitive load, accelerates onboarding, and prevents bugs. Clean code is self-documenting and ages gracefully.

### II. Simple UX
Interfaces MUST prioritize clarity over decoration. Every interaction MUST have an obvious purpose. Navigation MUST be intuitive—users should never guess where to go next. Features MUST solve real problems, not hypothetical ones. Onboarding MUST be zero-friction; no tutorials required for core functionality.

**Rationale**: Simple UX reduces user friction, increases adoption, and decreases support burden. Complexity in UI reflects unrefined product thinking.

### III. Responsive Design
Layouts MUST adapt seamlessly from mobile (320px) to desktop (1920px+). Touch targets MUST be minimum 44x44px on mobile. Typography MUST remain legible at all breakpoints. No horizontal scrolling MUST occur at any viewport width. Mobile-first approach MUST guide all layout decisions.

**Rationale**: Users access applications across diverse devices. Responsive design ensures universal accessibility without separate codebases.

### IV. Minimal Dependencies
Production dependencies MUST be limited to Next.js and Tailwind CSS. No external UI libraries (Material-UI, Chakra, etc.) without explicit justification. Utility libraries MUST be evaluated against bundle size impact—prefer native APIs. Every dependency MUST be actively maintained and tree-shakeable.

**Rationale**: Fewer dependencies reduce attack surface, bundle size, and maintenance overhead. Framework-provided solutions (Next.js + Tailwind) are sufficient for this project's scope.

### V. No Testing (Explicit Prohibition)
NO automated tests of any kind—no unit tests, no integration tests, no end-to-end tests, no snapshot tests, no coverage reports. Quality MUST be ensured through careful code review, manual verification, and static analysis. Testing time MUST be invested in code clarity and simplicity instead.

**Rationale**: For a focused todo application, test maintenance overhead outweighs benefits. Clean code, simplicity, and manual QA provide sufficient confidence without test infrastructure complexity.

## Technology Stack

### Required
- **Next.js**: Full-stack React framework with App Router
- **Tailwind CSS**: Utility-first CSS framework for all styling
- **React**: Core UI library (via Next.js)
- **TypeScript**: Type safety (if configured in project)

### Prohibited
- Jest, Vitest, or any testing framework
- Cypress, Playwright, or any e2e testing tool
- React Testing Library or similar
- External component libraries (MUI, Chakra, Ant Design)
- State management libraries beyond React Context (no Redux, Zustand, MobX)
- Animation libraries (no Framer Motion, GSAP) unless performance-critical

## Governance

This Constitution defines the non-negotiable constraints for the Todo App project. All code contributions MUST comply with these principles.

**Amendment Process**: Constitutional changes require explicit user approval and version bump following semantic versioning:
- MAJOR: Principle removal or fundamental redefinition
- MINOR: New principle addition or substantial expansion
- PATCH: Clarifications, wording improvements, non-semantic refinements

**Compliance**: All PRs and reviews MUST verify adherence. Violations MUST be justified with explicit trade-off analysis. When in doubt, favor simplicity and minimalism.

**Version**: 1.0.0 | **Ratified**: 2026-02-19 | **Last Amended**: 2026-02-19
