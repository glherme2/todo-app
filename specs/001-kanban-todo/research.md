# Research: Kanban Todo Application

**Date**: 2026-02-19
**Feature**: Kanban Todo Application
**Status**: Complete

## Technology Decisions

### 1. State Management: React Context + useReducer (NOT Redux)

**Decision**: Use React Context with useReducer for global state management.

**Rationale**:
- Constitution prohibits Redux and external state libraries
- React Context + useReducer is built into React, no additional dependencies
- Sufficient for this application's state complexity (auth, projects, theme)
- Better tree-shaking and smaller bundle size

**Implementation Pattern**:
```typescript
// context/AuthContext.tsx
const AuthContext = createContext<AuthState | null>(null);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN': return { ...state, user: action.payload };
    case 'LOGOUT': return { ...state, user: null };
    default: return state;
  }
}
```

**Alternatives Rejected**:
- Redux: Prohibited by constitution
- Zustand: Prohibited by constitution
- MobX: Prohibited by constitution

### 2. Data Fetching: Next.js App Router + fetch API (NOT TanStack Query)

**Decision**: Use Next.js App Router Server Components with native fetch API.

**Rationale**:
- Constitution requires minimal dependencies
- Next.js App Router provides built-in data fetching patterns
- Server Components reduce client-side JavaScript
- Native fetch API is sufficient for this use case

**Implementation Pattern**:
```typescript
// Server Component (default in App Router)
export default async function ProjectPage({ params }: { params: { id: string } }) {
  const project = await fetch(`/api/projects/${params.id}`).then(r => r.json());
  return <ProjectView project={project} />;
}
```

**Alternatives Rejected**:
- TanStack Query: Violates minimal dependencies principle
- SWR: Violates minimal dependencies principle
- React Query: Violates minimal dependencies principle

### 3. Database: MongoDB with Mongoose

**Decision**: Use MongoDB with Mongoose ODM.

**Rationale**:
- User explicitly requested non-relational database
- MongoDB fits document-based data model (User → Projects → Tasks)
- Mongoose provides schema validation and TypeScript support
- Natural mapping to JSON/REST API

**Schema Design**:
- User collection: authentication data
- Project collection: references User (owner)
- Task collection: references Project (parent)

### 4. Styling: Tailwind CSS

**Decision**: Use Tailwind CSS 3.4+ for all styling.

**Rationale**:
- Constitution requires Tailwind CSS
- Utility-first approach enables rapid UI development
- Built-in responsive design utilities
- No runtime CSS-in-JS overhead

### 5. Authentication: JWT + bcryptjs

**Decision**: Use JWT tokens stored in HTTP-only cookies with bcryptjs for password hashing.

**Rationale**:
- Stateless authentication scales well
- HTTP-only cookies prevent XSS attacks
- bcryptjs is industry standard for password hashing
- 7-day session expiration per requirements

**Implementation**:
- Password hashed with bcrypt (cost factor 12)
- JWT signed with HS256 algorithm
- Token stored in HTTP-only, Secure, SameSite cookie
- Refresh on activity to extend 7-day window

### 6. Drag and Drop: Native HTML5 Drag and Drop API

**Decision**: Use native HTML5 Drag and Drop API (NOT react-beautiful-dnd or @dnd-kit).

**Rationale**:
- Constitution requires minimal dependencies
- Native API is sufficient for Kanban board needs
- No additional bundle size from libraries
- Full control over behavior

**Implementation Pattern**:
```typescript
// Native HTML5 drag and drop
<div
  draggable
  onDragStart={handleDragStart}
  onDragOver={handleDragOver}
  onDrop={handleDrop}
>
```

**Alternatives Rejected**:
- react-beautiful-dnd: Additional dependency, heavy bundle
- @dnd-kit: Additional dependency, unnecessary complexity

### 7. Theme System: CSS Custom Properties + Tailwind

**Decision**: Use CSS custom properties with Tailwind dark mode.

**Rationale**:
- Tailwind built-in dark mode support
- CSS custom properties enable runtime theme switching
- Easy to add new themes by updating CSS variables
- No JavaScript theme management needed

**Implementation**:
```css
/* globals.css */
:root {
  --background: 255 255 255;
  --foreground: 0 0 0;
}

.dark {
  --background: 0 0 0;
  --foreground: 255 255 255;
}
```

## Research Findings

### Next.js App Router Best Practices

1. **Server Components by default**: Use Server Components for data fetching, Client Components only for interactivity
2. **Route handlers**: Use `route.ts` files in `app/api/` for API endpoints
3. **Dynamic routes**: Use `[id]` folder structure for dynamic segments
4. **Loading states**: Use `loading.tsx` for Suspense boundaries

### MongoDB Best Practices

1. **Indexing**: Index on userId for project queries, projectId for task queries
2. **Schema validation**: Use Mongoose schemas with strict validation
3. **Connection pooling**: Reuse MongoDB connection across requests
4. **Soft deletes**: Add `deletedAt` field instead of hard deletion

### Responsive Design Strategy

1. **Mobile-first**: Base styles for mobile, use `md:`, `lg:` breakpoints
2. **Touch targets**: Minimum 44x44px for all interactive elements
3. **Sidebar**: Collapsible on mobile (hidden by default, toggle button)
4. **Kanban**: Horizontal scroll on mobile, full width on desktop

## Dependencies Summary

### Production Dependencies (Constitution-Compliant)

```json
{
  "next": "^14.0.0",
  "react": "^18.0.0",
  "react-dom": "^18.0.0",
  "tailwindcss": "^3.4.0",
  "mongoose": "^8.0.0",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.0"
}
```

### Dev Dependencies

```json
{
  "typescript": "^5.0.0",
  "@types/react": "^18.0.0",
  "@types/node": "^20.0.0"
}
```

**Note**: No testing frameworks per constitution.

## Open Questions Resolved

1. **Q**: How to handle drag-and-drop without external libraries?
   **A**: Use native HTML5 Drag and Drop API with React event handlers

2. **Q**: How to manage server state without TanStack Query?
   **A**: Use Next.js Server Components for initial fetch, React Context for mutations

3. **Q**: How to structure MongoDB collections?
   **A**: Three collections: Users, Projects, Tasks with proper indexing

## Research Complete

All technology decisions align with the Todo App Constitution:
- ✅ Minimal dependencies (Next.js + Tailwind only for UI)
- ✅ No external state management (React Context only)
- ✅ No external data fetching libraries (native fetch + App Router)
- ✅ No external drag-and-drop libraries (native HTML5 API)
- ✅ No testing frameworks
