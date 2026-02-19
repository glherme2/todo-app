# MongoDB Initialization Scripts

This directory contains MongoDB initialization scripts that run automatically when the container starts for the first time.

## How It Works

- MongoDB executes all `.js` and `.sh` files in this directory on first container startup
- Scripts only run when the data directory is empty (first start or after `docker-compose down -v`)
- Scripts are executed in alphabetical order
- The database specified in `MONGODB_DATABASE` environment variable is available as `db`

## Usage

1. Create a JavaScript file with your initialization logic (e.g., `seed.js`)
2. Place it in this directory
3. Restart the container with a fresh volume: `docker-compose down -v && docker-compose up -d`
4. MongoDB will execute your script automatically

## Example

See `seed-example.js` for a sample initialization script.

## Important Notes

- Scripts only run on first container start with an empty data volume
- If you need to re-run scripts, you must reset the volume: `docker-compose down -v`
- Use `print()` statements in your scripts to see output in container logs
