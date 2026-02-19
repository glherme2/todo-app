# Research: Docker MongoDB Containerization

**Date**: 2026-02-19
**Feature**: Docker MongoDB Containerization
**Status**: Complete

## Technology Decisions

### 1. MongoDB Version: 7.0 (latest stable)

**Decision**: Use MongoDB 7.0 official Docker image

**Rationale**:
- Latest stable release with active support
- Performance improvements over 6.x
- Compatible with mongoose 8.x (used in application)
- Well-maintained official Docker image
- Security patches actively released

**Alternatives considered**:
- MongoDB 6.0: Still supported but older; rejected in favor of latest stable
- MongoDB 5.0: Approaching end-of-life; rejected
- MongoDB 4.4: End-of-life; rejected

### 2. Docker Compose Version: 3.8

**Decision**: Use Docker Compose file format 3.8

**Rationale**:
- Widely supported across Docker Compose versions
- Includes all needed features (volumes, health checks, environment variables)
- Compatible with Docker Engine 19.03.0+
- No need for newer 3.9+ features

### 3. Volume Strategy: Named Volume

**Decision**: Use named Docker volume (`mongo_data`)

**Rationale**:
- Cross-platform compatible (macOS, Windows, Linux)
- Better performance than bind mounts on macOS/Windows (Docker Desktop uses virtualization)
- Managed by Docker engine (reliable, optimized)
- Survives container removal
- Easy backup/restore with `docker run --volumes-from` or `docker cp`

**Alternatives considered**:
- Bind mount to `./data`: Rejected due to permission issues on macOS/Windows and slower performance
- tmpfs: Rejected - no persistence across restarts

### 4. Port Configuration

**Decision**: Default 27017 with environment variable override

**Rationale**:
- 27017 is MongoDB's standard port
- Most MongoDB tools default to this port
- Environment variable (`MONGODB_PORT`) allows easy customization
- Format: `${MONGODB_PORT:-27017}` uses default if not set

### 5. Authentication: Disabled for Local Development

**Decision**: No authentication required (development only)

**Rationale**:
- Simplifies setup (no credentials to manage)
- Faster iteration during development
- Matches current application setup
- Safe for local development (not exposed to network)
- Can be enabled later if needed:
  ```yaml
  environment:
    MONGO_INITDB_ROOT_USERNAME: admin
    MONGO_INITDB_ROOT_PASSWORD: password
  ```

**Security consideration**:
- Production must use managed MongoDB with authentication
- This setup is for local development only
- Container not exposed beyond localhost

### 6. Health Checks: mongosh ping

**Decision**: Use `mongosh --eval "db.adminCommand('ping')"`

**Rationale**:
- Verifies MongoDB is actually accepting connections, not just that container is running
- Available in MongoDB 7.0 official image
- Can be used with Docker Compose `depends_on` conditions (future enhancement)
- Quick execution (< 1 second)

**Configuration**:
```yaml
healthcheck:
  test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
  interval: 10s
  timeout: 5s
  retries: 5
  start_period: 40s
```

### 7. Initialization Scripts

**Decision**: Support optional seed scripts in `mongo-init/`

**Rationale**:
- MongoDB official image automatically executes `.js` and `.sh` files in `/docker-entrypoint-initdb.d/`
- Only runs when data directory is empty (first start)
- Allows seeding development data
- Can create indexes, users, sample documents

**Usage**:
- Mount `./mongo-init:/docker-entrypoint-initdb.d:ro`
- Read-only mount for security
- Developer can add `seed.js` for sample data

### 8. Restart Policy: unless-stopped

**Decision**: Use `restart: unless-stopped`

**Rationale**:
- Container restarts automatically if it crashes
- Doesn't restart if developer manually stops it (`docker-compose stop`)
- Good balance between reliability and control
- Alternative: `always` (restarts even after manual stop) - too aggressive

### 9. Container Name: kanban-mongodb

**Decision**: Explicit container name

**Rationale**:
- Easier to identify in `docker ps` output
- Simplifies manual commands: `docker logs kanban-mongodb`
- Prevents Docker from generating random names

## Best Practices Applied

### Docker Best Practices
1. **Specific image tag**: `mongo:7.0` not `mongo:latest` (reproducibility)
2. **Named volumes**: Better than bind mounts for databases
3. **Health checks**: Verify service readiness
4. **Environment variables**: Configuration externalized
5. **Read-only mounts**: Init scripts mounted read-only
6. **Resource constraints**: Can add memory/CPU limits if needed

### MongoDB Best Practices
1. **Version pinning**: Fixed to 7.0 for consistency
2. **Database initialization**: `MONGO_INITDB_DATABASE` sets default DB
3. **Data directory**: Standard `/data/db` path
4. **No root user**: Only needed for admin operations (not used in dev)

### Development Experience
1. **Single command**: `docker-compose up -d`
2. **Fast startup**: ~10-15 seconds to ready state
3. **Easy reset**: `docker-compose down -v` for clean slate
4. **Logs access**: `docker-compose logs -f mongodb`
5. **Shell access**: `docker-compose exec mongodb mongosh`

## Platform Considerations

### macOS (Docker Desktop)
- Named volumes perform better than bind mounts
- No additional configuration needed
- Docker Desktop handles virtualization

### Windows (Docker Desktop)
- Named volumes recommended over bind mounts
- WSL2 backend preferred for better performance
- No line ending issues (init scripts)

### Linux (Docker Engine)
- Native performance with named volumes
- No virtualization overhead
- Can use either named volumes or bind mounts (chose named for consistency)

## Migration Considerations

### From Local MongoDB Install
1. Export: `mongodump --out ./backup`
2. Stop local service
3. Start Docker MongoDB
4. Import: `mongorestore --host localhost:27017 ./backup`

### From Existing Docker Setup
- If already using Docker for MongoDB, this just standardizes the configuration
- Data can be migrated by copying volume contents

### Fresh Setup
- No migration needed
- Application connects with existing `MONGODB_URI` environment variable

## Future Enhancements (Out of Scope)

These are documented but not implemented:

1. **MongoDB Replica Set**: For testing replica set features (elections, failover)
2. **MongoDB Authentication**: If security requirements change
3. **MongoDB Exporter**: For metrics collection
4. **Backup Automation**: Scheduled backups of development data
5. **Multiple Database Support**: If microservices architecture adopted

## Dependencies

### Required
- Docker Engine 20.10+
- Docker Compose 2.0+

### Optional
- mongosh (for command-line access)
- MongoDB Compass (GUI client)

## Research Complete

All technology decisions align with the project needs:
- ✅ Simple, single-command setup
- ✅ Cross-platform compatibility
- ✅ Data persistence
- ✅ Configurable without code changes
- ✅ No additional production dependencies
- ✅ Follows Docker and MongoDB best practices
