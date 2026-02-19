# API Contracts: Kanban Todo Application

**Date**: 2026-02-19
**Protocol**: REST over HTTPS
**Format**: JSON
**Base URL**: `/api`

## Authentication

All protected endpoints require a valid session cookie. The session is established via `/api/auth/login` and cleared via `/api/auth/logout`.

### Session Management

- **Cookie Name**: `session_token`
- **Cookie Attributes**: HttpOnly, Secure (in production), SameSite=Strict
- **Expiration**: 7 days of inactivity
- **Refresh**: Session extended on each authenticated request

---

## Endpoints

### 1. Authentication Endpoints

#### POST /api/auth/register

Register a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Validation**:
- Email: Valid email format, unique
- Password: Minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 number

**Success Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "theme": "light",
      "createdAt": "2026-02-19T10:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid email format or password requirements not met
- `409 Conflict`: Email already registered

---

#### POST /api/auth/login

Authenticate user and establish session.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "theme": "light"
    }
  }
}
```
**Note**: Session cookie is set in response headers.

**Error Responses**:
- `401 Unauthorized`: Invalid credentials

---

#### POST /api/auth/logout

Clear user session.

**Request**: Empty body

**Success Response (200 OK)**:
```json
{
  "success": true
}
```
**Note**: Session cookie is cleared in response headers.

---

### 2. Project Endpoints

#### GET /api/projects

List all projects for the authenticated user.

**Query Parameters**: None

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "507f1f77bcf86cd799439012",
        "name": "Website Redesign",
        "description": "Redesign company website",
        "createdAt": "2026-02-19T10:00:00.000Z",
        "updatedAt": "2026-02-19T12:00:00.000Z"
      }
    ]
  }
}
```

---

#### POST /api/projects

Create a new project.

**Request**:
```json
{
  "name": "Marketing Campaign",
  "description": "Q1 marketing initiatives"
}
```

**Validation**:
- Name: Required, 1-100 characters, unique per user
- Description: Optional, max 500 characters

**Success Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "507f1f77bcf86cd799439013",
      "name": "Marketing Campaign",
      "description": "Q1 marketing initiatives",
      "createdAt": "2026-02-19T10:00:00.000Z",
      "updatedAt": "2026-02-19T10:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid name (empty, too long, or invalid characters)
- `409 Conflict`: Project name already exists for this user

---

#### GET /api/projects/:id

Get a specific project by ID.

**Path Parameters**:
- `id`: Project ID (MongoDB ObjectId)

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "507f1f77bcf86cd799439012",
      "name": "Website Redesign",
      "description": "Redesign company website",
      "createdAt": "2026-02-19T10:00:00.000Z",
      "updatedAt": "2026-02-19T12:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `404 Not Found`: Project does not exist or user does not have access

---

#### PUT /api/projects/:id

Update a project.

**Path Parameters**:
- `id`: Project ID

**Request**:
```json
{
  "name": "Updated Project Name",
  "description": "Updated description"
}
```

**Validation**: Same as POST /api/projects

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "507f1f77bcf86cd799439012",
      "name": "Updated Project Name",
      "description": "Updated description",
      "createdAt": "2026-02-19T10:00:00.000Z",
      "updatedAt": "2026-02-19T14:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid input
- `404 Not Found`: Project does not exist
- `409 Conflict`: Project name already exists

---

#### DELETE /api/projects/:id

Delete a project and all its tasks.

**Path Parameters**:
- `id`: Project ID

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Project and associated tasks deleted"
  }
}
```

**Error Responses**:
- `404 Not Found`: Project does not exist

---

### 3. Task Endpoints

#### GET /api/tasks

List tasks for a project with optional filtering.

**Query Parameters**:
- `projectId` (required): Project ID to filter tasks
- `status` (optional): Filter by status (backlog, todo, in-progress, review, completed)
- `priority` (optional): Filter by priority (low, medium, high)
- `search` (optional): Search term for title/description

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "507f1f77bcf86cd799439014",
        "title": "Design homepage mockup",
        "description": "Create initial design concepts",
        "status": "in-progress",
        "priority": "high",
        "dueDate": "2026-03-01T00:00:00.000Z",
        "createdAt": "2026-02-19T10:00:00.000Z",
        "updatedAt": "2026-02-19T12:00:00.000Z",
        "projectId": "507f1f77bcf86cd799439012"
      }
    ]
  }
}
```

---

#### POST /api/tasks

Create a new task.

**Request**:
```json
{
  "title": "Implement navigation",
  "description": "Create responsive navigation component",
  "status": "todo",
  "priority": "medium",
  "projectId": "507f1f77bcf86cd799439012",
  "dueDate": "2026-03-15T00:00:00.000Z"
}
```

**Validation**:
- Title: Required, 1-200 characters
- Description: Optional, max 2000 characters
- Status: Required, must be valid enum value
- Priority: Required, must be valid enum value
- ProjectId: Required, must be valid project owned by user
- DueDate: Optional, must be valid ISO 8601 date

**Success Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "507f1f77bcf86cd799439015",
      "title": "Implement navigation",
      "description": "Create responsive navigation component",
      "status": "todo",
      "priority": "medium",
      "dueDate": "2026-03-15T00:00:00.000Z",
      "projectId": "507f1f77bcf86cd799439012",
      "createdAt": "2026-02-19T10:00:00.000Z",
      "updatedAt": "2026-02-19T10:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid input data
- `404 Not Found`: Project does not exist

---

#### PUT /api/tasks/:id

Update a task.

**Path Parameters**:
- `id`: Task ID

**Request**:
```json
{
  "title": "Updated task title",
  "description": "Updated description",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2026-03-20T00:00:00.000Z"
}
```

**Note**: All fields optional - only provided fields are updated.

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "507f1f77bcf86cd799439015",
      "title": "Updated task title",
      "description": "Updated description",
      "status": "in-progress",
      "priority": "high",
      "dueDate": "2026-03-20T00:00:00.000Z",
      "projectId": "507f1f77bcf86cd799439012",
      "createdAt": "2026-02-19T10:00:00.000Z",
      "updatedAt": "2026-02-19T14:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid input data
- `404 Not Found`: Task does not exist

---

#### DELETE /api/tasks/:id

Delete a task.

**Path Parameters**:
- `id`: Task ID

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Task deleted"
  }
}
```

**Error Responses**:
- `404 Not Found`: Task does not exist

---

### 4. User Endpoints

#### GET /api/user/profile

Get current user profile.

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "theme": "light"
    }
  }
}
```

---

#### PUT /api/user/theme

Update user theme preference.

**Request**:
```json
{
  "theme": "dark"
}
```

**Validation**:
- Theme: Required, must be "light" or "dark"

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "theme": "dark"
    }
  }
}
```

---

## Error Response Format

All errors follow this structure:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "email": "Email is required",
      "password": "Password must be at least 8 characters"
    }
  }
}
```

**Error Codes**:
- `VALIDATION_ERROR`: Input validation failed
- `UNAUTHORIZED`: Authentication required or failed
- `FORBIDDEN`: User does not have permission
- `NOT_FOUND`: Resource does not exist
- `CONFLICT`: Resource already exists (duplicate)
- `INTERNAL_ERROR`: Server error

---

## Rate Limiting

**Not implemented in v1** - To be added in future versions if needed.

Suggested limits for v2:
- 100 requests per minute per user
- 1000 requests per hour per user
