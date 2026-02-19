# Data Model: Kanban Todo Application

**Date**: 2026-02-19
**Feature**: Kanban Todo Application
**Database**: MongoDB with Mongoose ODM

## Entity Relationship Diagram

```
┌─────────────┐       ┌──────────────┐       ┌─────────────┐
│    User     │       │   Project    │       │    Task     │
├─────────────┤       ├──────────────┤       ├─────────────┤
│ _id         │──┐    │ _id          │──┐    │ _id         │
│ email       │  │    │ name         │  │    │ title       │
│ passwordHash│  │    │ description  │  │    │ description │
│ createdAt   │  └───>│ userId       │  └───>│ projectId   │
│ updatedAt   │       │ createdAt    │       │ status      │
└─────────────┘       │ updatedAt    │       │ priority    │
                      └──────────────┘       │ createdAt   │
                                             │ updatedAt   │
                                             └─────────────┘
```

## Collections

### 1. Users Collection

**Purpose**: Store user authentication and account information

**Mongoose Schema**:

```typescript
// models/User.ts
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Invalid email format']
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [60, 'Password hash must be bcrypt format']
  },
  theme: {
    type: String,
    enum: ['light', 'dark'],
    default: 'light'
  }
}, {
  timestamps: true,
  collection: 'users'
});

// Index for email lookups (authentication)
UserSchema.index({ email: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
```

**Validation Rules**:
- Email must be unique across all users
- Email format must be valid
- Password is stored as bcrypt hash (never plain text)
- Theme must be either 'light' or 'dark'

**Indexes**:
- `{ email: 1 }` - Unique, for authentication lookups

---

### 2. Projects Collection

**Purpose**: Store project containers that organize tasks

**Mongoose Schema**:

```typescript
// models/Project.ts
import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    minlength: [1, 'Project name cannot be empty'],
    maxlength: [100, 'Project name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Project must belong to a user'],
    index: true
  }
}, {
  timestamps: true,
  collection: 'projects'
});

// Compound index for user-scoped project lookups
ProjectSchema.index({ userId: 1, name: 1 });
ProjectSchema.index({ userId: 1, updatedAt: -1 });

export default mongoose.models.Project || mongoose.model('Project', ProjectSchema);
```

**Validation Rules**:
- Name is required and cannot be empty
- Name must be unique per user (enforced at application level)
- Maximum name length: 100 characters
- Maximum description length: 500 characters
- Must reference a valid User (userId)

**Indexes**:
- `{ userId: 1, name: 1 }` - Compound index for user project lists
- `{ userId: 1, updatedAt: -1 }` - For sorting projects by recency

**Relationships**:
- Many-to-One with User (each project belongs to one user, each user has many projects)

---

### 3. Tasks Collection

**Purpose**: Store individual tasks within projects

**Mongoose Schema**:

```typescript
// models/Task.ts
import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    minlength: [1, 'Task title cannot be empty'],
    maxlength: [200, 'Task title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
    default: ''
  },
  status: {
    type: String,
    enum: ['backlog', 'todo', 'in-progress', 'review', 'completed'],
    required: [true, 'Status is required'],
    default: 'backlog',
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Task must belong to a project'],
    index: true
  },
  dueDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  collection: 'tasks'
});

// Compound index for project-scoped task queries
TaskSchema.index({ projectId: 1, status: 1 });
TaskSchema.index({ projectId: 1, priority: 1 });
TaskSchema.index({ projectId: 1, createdAt: -1 });

// Text index for search functionality
TaskSchema.index({ title: 'text', description: 'text' });

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);
```

**Validation Rules**:
- Title is required and cannot be empty
- Maximum title length: 200 characters
- Maximum description length: 2000 characters
- Status must be one of: backlog, todo, in-progress, review, completed
- Priority must be one of: low, medium, high
- Must reference a valid Project (projectId)

**Indexes**:
- `{ projectId: 1, status: 1 }` - For filtering tasks by status
- `{ projectId: 1, priority: 1 }` - For filtering tasks by priority
- `{ projectId: 1, createdAt: -1 }` - For sorting tasks by recency
- `{ title: 'text', description: 'text' }` - For full-text search

**Relationships**:
- Many-to-One with Project (each task belongs to one project, each project has many tasks)

---

## State Transitions

### Task Status Flow

```
┌──────────┐     ┌──────────┐     ┌──────────────┐
│  BACKLOG │────>│   TODO   │────>│  IN PROGRESS │
└──────────┘     └──────────┘     └──────────────┘
                                       │
                                       v
┌──────────┐     ┌──────────┐     ┌──────────┐
│ COMPLETED│<────│  REVIEW  │<────│ IN PROGRESS
└──────────┘     └──────────┘     └──────────┘
```

**Rules**:
- Tasks can move between any status (no strict workflow enforcement)
- Status changes are immediate (no approval process)
- Completed tasks can be moved back to any status

---

## Data Access Patterns

### Authentication Queries

1. **Login**: Find user by email
   ```javascript
   db.users.findOne({ email: "user@example.com" })
   ```

2. **Session Validation**: Find user by ID
   ```javascript
   db.users.findOne({ _id: ObjectId("...") })
   ```

### Project Queries

1. **List user's projects**: Find all projects for a user, sorted by update time
   ```javascript
   db.projects.find({ userId: ObjectId("...") }).sort({ updatedAt: -1 })
   ```

2. **Get project by ID**: Ensure user owns the project
   ```javascript
   db.projects.findOne({ _id: ObjectId("..."), userId: ObjectId("...") })
   ```

3. **Check project name uniqueness**: Verify no duplicate names per user
   ```javascript
   db.projects.findOne({ userId: ObjectId("..."), name: "Project Name" })
   ```

### Task Queries

1. **List all tasks in project**: Get all tasks for a project
   ```javascript
   db.tasks.find({ projectId: ObjectId("...") }).sort({ createdAt: -1 })
   ```

2. **Filter by status**: Get tasks in specific column
   ```javascript
   db.tasks.find({ projectId: ObjectId("..."), status: "in-progress" })
   ```

3. **Filter by priority**: Get high priority tasks
   ```javascript
   db.tasks.find({ projectId: ObjectId("..."), priority: "high" })
   ```

4. **Search tasks**: Full-text search on title and description
   ```javascript
   db.tasks.find(
     { $text: { $search: "search term" }, projectId: ObjectId("...") }
   )
   ```

5. **Combined filter**: Status + search
   ```javascript
   db.tasks.find({
     projectId: ObjectId("..."),
     status: "todo",
     $text: { $search: "search term" }
   })
   ```

---

## Data Isolation & Security

### User Data Isolation

Every query MUST include the user context to prevent cross-user data access:

```typescript
// CORRECT: Always filter by userId
const projects = await Project.find({ userId: currentUser._id });

// INCORRECT: Never query by ID alone without user verification
const project = await Project.findById(projectId); // DANGEROUS
```

### Security Patterns

1. **Cascade Delete**: When a user deletes their account, all their projects and tasks must be deleted
2. **Project Deletion**: When a project is deleted, all its tasks must be deleted
3. **Authorization Check**: Every API endpoint must verify the authenticated user owns the requested resource

---

## Performance Considerations

1. **Indexing Strategy**: All query fields are indexed for O(log n) lookups
2. **Pagination**: Not implemented in v1 (assumes <1000 tasks per project)
3. **Text Search**: MongoDB text index supports basic search; for advanced search, consider Atlas Search
4. **Connection Pooling**: Reuse MongoDB connections across requests

---

## Migration Notes

### Initial Schema Version

This is v1 of the data model. Future migrations should:
1. Add `deletedAt` fields for soft deletes
2. Add task ordering/position within columns
3. Add task labels/tags
4. Add task comments/activity log
5. Add project sharing/collaboration (multi-user projects)
