# Kanban Todo App

A multi-user Kanban todo application with project-based organization, built with Next.js, React, and MongoDB.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher
- **npm** or **yarn**
- **Docker** and **Docker Compose** (for MongoDB)
  - [Docker Desktop for Mac/Windows](https://www.docker.com/products/docker-desktop)
  - [Docker Engine for Linux](https://docs.docker.com/engine/install/)

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd todo-app
```

### 2. Set Up MongoDB (Docker)

```bash
# Copy environment file
cp .env.example .env

# Start MongoDB container
docker compose up -d

# Verify MongoDB is running
docker compose ps
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment

Create a `.env.local` file in the project root:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your settings:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/kanban-todo

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## MongoDB Docker Setup

This project uses Docker to run MongoDB locally. This provides a consistent database environment across all development machines.

### Daily Commands

```bash
# Start MongoDB
docker compose up -d

# Stop MongoDB
docker compose down

# View logs
docker compose logs -f mongodb

# Access MongoDB shell
docker compose exec mongodb mongosh

# Reset database (WARNING: deletes all data)
docker compose down -v
```

### Configuration

You can customize MongoDB settings by editing the `.env` file:

```env
# Change the port (default: 27017)
MONGODB_PORT=27018

# Change the database name (default: kanban-todo)
MONGODB_DATABASE=my-app
```

After changing settings, restart the container:

```bash
docker compose restart
```

### Data Persistence

MongoDB data is automatically persisted in a Docker volume. Your data survives:
- Container restarts
- Docker Compose down/up cycles
- Docker daemon restarts

### Seeding Data

Place JavaScript files in the `mongo-init/` directory to automatically seed data on first container start. See `mongo-init/seed-example.js` for an example.

## Recent Polish & UX Improvements

### 🎨 Enhanced User Experience
- **Skeleton Loading States**: Smooth loading animations for all async operations
- **Mobile-Responsive Layout**: Collapsible sidebar with touch-friendly navigation
- **Error Boundaries**: Graceful error handling with recovery options
- **Empty States**: Helpful guidance when projects or tasks are empty
- **Form Validation**: Real-time validation with descriptive error messages

### 🔒 Security Hardening
- **Authentication Middleware**: Protected routes with automatic redirects
- **Data Isolation**: Users can only access their own projects and tasks
- **Input Validation**: Server-side validation on all API endpoints
- **JWT Security**: Secure token-based authentication with HTTP-only cookies

### 🚀 Performance Optimizations
- **MongoDB Indexes**: Optimized database queries with proper indexing
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Build Optimization**: Fixed TypeScript errors and improved build performance
- **Component Architecture**: Modular design with reusable UI components

## Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Project Structure

```
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/       # React components
│   ├── context/          # React Context providers
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions
│   └── models/           # Mongoose models
├── docker-compose.yml    # Docker Compose configuration
├── mongo-init/           # MongoDB initialization scripts
├── data/                 # MongoDB data (gitignored)
└── specs/                # Feature specifications
```

## Troubleshooting

### Port Already in Use

If you see `bind: address already in use`, change the port in `.env`:

```env
MONGODB_PORT=27018
```

Then restart: `docker compose restart`

### MongoDB Won't Start

Check the logs:

```bash
docker compose logs mongodb
```

Common issues:
- **Port conflict**: Change `MONGODB_PORT` in `.env`
- **Disk space**: Free up disk space
- **Memory**: Ensure Docker has at least 2GB memory allocated

### Reset Database

To start with a clean database:

```bash
# WARNING: This deletes all data
docker compose down -v
docker compose up -d
```

## Features

- ✅ **User authentication** (register/login/logout) with secure JWT sessions
- ✅ **Project management** (create, edit, delete projects) with full CRUD operations
- ✅ **Kanban board** with drag-and-drop (Backlog, Todo, In Progress, Review, Completed)
- ✅ **Task management** with priorities, due dates, descriptions, and status tracking
- ✅ **Responsive design** with mobile-first approach and collapsible sidebar
- ✅ **Loading states** with skeleton components for better UX
- ✅ **Error handling** with graceful error boundaries and user-friendly messages
- ✅ **Empty states** with helpful guidance when no data is present
- ✅ **Form validation** with real-time validation and clear error messages
- ✅ **Data security** with proper authentication and data isolation
- ✅ **MongoDB persistence** with optimized indexes and queries
- 🔄 List view with filters and search (planned)
- 🔄 Theme switching (Light/Dark) (planned)

## Technology Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.4+
- **Database**: MongoDB 7.0 (via Docker)
- **ODM**: Mongoose 8.x
- **Authentication**: JWT with bcryptjs
- **Containerization**: Docker & Docker Compose

## Documentation

- [Quickstart Guide](specs/001-kanban-todo/quickstart.md) - Detailed setup instructions
- [Docker MongoDB Setup](specs/002-docker-mongodb/quickstart.md) - MongoDB Docker configuration
- [API Contracts](specs/001-kanban-todo/contracts/api.md) - API documentation

## License

[Your License Here]

## Contributing

[Your Contributing Guidelines Here]
