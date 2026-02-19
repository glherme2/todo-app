# Quickstart: Docker MongoDB Setup

**Date**: 2026-02-19
**Setup Time**: ~5 minutes

## Prerequisites

- Docker Engine 20.10+ installed
- Docker Compose 2.0+ installed
- (Optional) mongosh for command-line MongoDB access

## Installation Check

```bash
# Verify Docker is installed
docker --version
# Expected: Docker version 20.10.x or higher

# Verify Docker Compose is installed
docker-compose --version
# Expected: Docker Compose version 2.x.x or higher

# Verify Docker daemon is running
docker ps
# Should show no errors
```

## Setup Instructions

### 1. Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# (Optional) Edit .env to customize settings
# MONGODB_PORT=27017        # Change if port is already in use
# MONGODB_DATABASE=kanban-todo  # Change database name if desired
```

### 2. Start MongoDB

```bash
# Start the MongoDB container in detached mode
docker-compose up -d

# You should see:
# Creating volume "todo-app_mongo_data" with local driver
# Creating kanban-mongodb ... done
```

### 3. Verify MongoDB is Running

```bash
# Check container status
docker-compose ps

# Expected output:
# NAME            COMMAND                  SERVICE    STATUS   PORTS
# kanban-mongodb  "docker-entrypoint.s…"   mongodb    running  0.0.0.0:27017->27017/tcp

# Check health status
docker-compose exec mongodb mongosh --eval "db.adminCommand('ping')"

# Expected output:
# { ok: 1 }
```

### 4. Connect to MongoDB

**Option A: Using mongosh (command-line)**
```bash
mongosh mongodb://localhost:27017/kanban-todo
```

**Option B: Using the Application**
The application will automatically connect using the `MONGODB_URI` from your `.env` file.

**Option C: Using MongoDB Compass (GUI)**
1. Download MongoDB Compass from https://www.mongodb.com/products/compass
2. Connect with URI: `mongodb://localhost:27017/kanban-todo`

## Daily Usage

### Start MongoDB
```bash
docker-compose up -d
```

### Stop MongoDB
```bash
docker-compose down
```

### View Logs
```bash
# View logs in real-time
docker-compose logs -f mongodb

# View last 50 lines
docker-compose logs --tail=50 mongodb
```

### Access MongoDB Shell
```bash
docker-compose exec mongodb mongosh mongodb://localhost:27017/kanban-todo
```

### Restart MongoDB
```bash
# Soft restart (keeps data)
docker-compose restart mongodb

# Hard restart (keeps data)
docker-compose down && docker-compose up -d
```

## Data Persistence

Your data is automatically persisted in a Docker volume named `mongo_data`. It survives:
- Container restarts
- Docker Compose down/up cycles
- Docker daemon restarts

**Verify persistence**:
```bash
# Create some data
docker-compose exec mongodb mongosh --eval "db.test.insertOne({message: 'Hello'})"

# Restart container
docker-compose restart mongodb

# Verify data still exists
docker-compose exec mongodb mongosh --eval "db.test.find()"
```

## Troubleshooting

### Port Already in Use

**Error**: `bind: address already in use`

**Solution**: Change the port in `.env`:
```bash
# .env
MONGODB_PORT=27018
```

Then restart:
```bash
docker-compose down
docker-compose up -d
```

Update your application connection string accordingly.

### Container Won't Start

**Check logs**:
```bash
docker-compose logs mongodb
```

**Common issues**:
- Insufficient disk space
- Memory constraints (MongoDB needs at least 256MB RAM)
- Corrupted data volume

### Reset Everything (WARNING: Deletes All Data)

```bash
# Stop and remove container and volume
docker-compose down -v

# Start fresh
docker-compose up -d
```

### Permission Denied (Linux)

If you encounter permission issues with the data directory:

```bash
# Create data directory with proper permissions
mkdir -p data
chmod 777 data
```

## Advanced Configuration

### Custom Port

Edit `.env`:
```bash
MONGODB_PORT=27018
```

Update application `.env.local`:
```bash
MONGODB_URI=mongodb://localhost:27018/kanban-todo
```

### Seed Data

Create `mongo-init/seed.js`:
```javascript
db = db.getSiblingDB('kanban-todo');

db.projects.insertMany([
  { name: 'Sample Project', description: 'Created automatically' }
]);
```

**Note**: Seed scripts only run on first container start (when data directory is empty).

### Multiple Databases

Each developer can use a different database by setting:
```bash
# .env
MONGODB_DATABASE=my-feature-db
```

This isolates data between different features or developers.

### Backup Data

```bash
# Create backup
docker-compose exec mongodb mongodump --out /data/backup/$(date +%Y%m%d)

# Copy backup to host
docker cp kanban-mongodb:/data/backup ./backups
```

### Restore Data

```bash
# Copy backup to container
docker cp ./backups/20240219 kanban-mongodb:/tmp/restore

# Restore
docker-compose exec mongodb mongorestore /tmp/restore
```

## Integration with Application

The application uses the `MONGODB_URI` environment variable to connect:

```bash
# .env.local (already configured)
MONGODB_URI=mongodb://localhost:27017/kanban-todo
```

When MongoDB is running in Docker, the application connects to it just like it would to a locally installed MongoDB.

## Migration from Local MongoDB

If you have data in a locally installed MongoDB:

```bash
# 1. Export from local MongoDB
mongodump --out ./mongo-backup

# 2. Stop local MongoDB service
# (depends on your OS - usually systemctl stop mongod or brew services stop mongodb)

# 3. Start Docker MongoDB
docker-compose up -d

# 4. Import data
docker-compose exec mongodb mongorestore /data/backup

# 5. Copy backup to container first
docker cp ./mongo-backup kanban-mongodb:/data/backup
docker-compose exec mongodb mongorestore /data/backup
```

## Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGODB_PORT` | 27017 | Port to expose MongoDB on localhost |
| `MONGODB_DATABASE` | kanban-todo | Default database name |
| `MONGODB_URI` | mongodb://localhost:27017/kanban-todo | Full connection URI |

## Next Steps

1. Verify application can connect: Start the app and check for database connection errors
2. Create test data: Use the application to create projects and tasks
3. Verify persistence: Stop and restart MongoDB, verify data is still there

## Support

For issues:
1. Check container logs: `docker-compose logs mongodb`
2. Verify port availability: `lsof -i :27017` (macOS/Linux) or `netstat -ano | findstr 27017` (Windows)
3. Check Docker status: `docker system info`
