# Quickstart: Kanban Todo Application

**Date**: 2026-02-19
**Setup Time**: ~10 minutes

## Prerequisites

- Node.js 18.x or higher
- npm or yarn
- MongoDB 6.x (local or cloud instance)
- Git

## Environment Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd todo-app
npm install
```

### 2. Environment Variables

Create `.env.local` file in the project root:

```bash
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/kanban-todo

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**For MongoDB Atlas (cloud)**:
```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kanban-todo?retryWrites=true&w=majority
```

### 3. Start MongoDB

**Local MongoDB**:
```bash
# macOS with Homebrew
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Docker
docker run -d -p 27017:27017 --name mongodb mongo:6
```

**Verify connection**:
```bash
mongosh
# Should open MongoDB shell
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── api/            # API Routes
│   ├── login/          # Login page
│   ├── register/       # Registration page
│   ├── projects/       # Projects pages
│   └── layout.tsx      # Root layout
├── components/          # React components
│   ├── ui/             # Base UI components
│   ├── layout/         # Layout components
│   ├── kanban/         # Kanban board components
│   ├── list/           # List view components
│   └── auth/           # Auth forms
├── lib/                # Utilities
├── context/            # React Context providers
├── models/             # Mongoose models
└── hooks/              # Custom hooks
```

## Common Commands

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build           # Production build
npm run start           # Start production server

# Code quality (if configured)
npm run lint            # Run ESLint
npm run type-check      # TypeScript type checking
```

## Database Operations

### View Data in MongoDB

```bash
mongosh
use kanban-todo

# View users
db.users.find().pretty()

# View projects
db.projects.find().pretty()

# View tasks
db.tasks.find().pretty()

# Count documents
db.users.countDocuments()
db.projects.countDocuments()
db.tasks.countDocuments()
```

### Reset Database

**⚠️ WARNING: This deletes all data!**

```bash
mongosh
db.users.drop()
db.projects.drop()
db.tasks.drop()
```

## Testing the Application

### Manual Test Checklist

**Authentication**:
- [ ] Register new account
- [ ] Login with credentials
- [ ] Logout
- [ ] Access protected route when logged out (should redirect to login)

**Projects**:
- [ ] Create new project
- [ ] View project in sidebar
- [ ] Switch between projects
- [ ] Edit project name
- [ ] Delete project (with confirmation)

**Tasks (Kanban)**:
- [ ] Add task to column
- [ ] Drag task between columns
- [ ] Edit task details
- [ ] Delete task
- [ ] View task count per column

**List View**:
- [ ] Switch to list view
- [ ] Filter by status
- [ ] Filter by priority
- [ ] Search tasks
- [ ] Return to Kanban view

**Theme**:
- [ ] Switch to dark theme
- [ ] Verify theme persists after refresh
- [ ] Switch back to light theme

**Responsive**:
- [ ] Test on mobile (320px width)
- [ ] Test on tablet (768px width)
- [ ] Test on desktop (1920px width)

## Troubleshooting

### MongoDB Connection Failed

**Error**: `MongoDB connection failed`

**Solutions**:
1. Verify MongoDB is running: `mongosh` should connect
2. Check `MONGODB_URI` in `.env.local`
3. For Atlas: Whitelist your IP in Atlas dashboard
4. Check network connectivity

### JWT Secret Error

**Error**: `JWT Secret is not defined`

**Solution**: Ensure `.env.local` exists and contains `JWT_SECRET` with at least 32 characters.

### Port 3000 Already in Use

```bash
# Kill process on port 3000 (macOS/Linux)
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- --port 3001
```

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Configuration

### Tailwind CSS

Configuration in `tailwind.config.ts`:
- Custom colors for light/dark themes
- Custom breakpoints for responsive design
- Custom animations for drag-and-drop

### MongoDB Indexes

Indexes are created automatically on application startup via Mongoose schema definitions:
- Users: `email` (unique)
- Projects: `userId + name`, `userId + updatedAt`
- Tasks: `projectId + status`, `projectId + priority`, text index on `title + description`

## Deployment

### Vercel (Recommended for Next.js)

1. Push code to GitHub
2. Connect repository in Vercel dashboard
3. Add environment variables in Vercel settings
4. Deploy

**Required Environment Variables**:
```
MONGODB_URI
JWT_SECRET
NEXT_PUBLIC_APP_URL
```

### Self-Hosted

```bash
# Build
npm run build

# Start production server
npm run start
```

## Next Steps

After setup, run `/speckit.tasks` to generate the implementation task list.

## Support

For issues or questions:
1. Check this quickstart guide
2. Review the specification: `specs/001-kanban-todo/spec.md`
3. Check API contracts: `specs/001-kanban-todo/contracts/api.md`
