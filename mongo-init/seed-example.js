// MongoDB Initialization Script
// This script runs automatically on first container startup
// It creates sample data for development purposes

// Get the database name from environment variable or use default
const dbName = process.env.MONGO_INITDB_DATABASE || 'kanban-todo';

// Switch to the target database
db = db.getSiblingDB(dbName);

// Create sample projects
const projectsResult = db.projects.insertMany([
  {
    name: 'Sample Project 1',
    description: 'A sample project created automatically by Docker initialization',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Sample Project 2',
    description: 'Another sample project for testing',
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print(`Created ${projectsResult.insertedIds.length} sample projects`);

// Create sample tasks for the first project
const firstProjectId = projectsResult.insertedIds[0];

const tasksResult = db.tasks.insertMany([
  {
    title: 'Welcome Task',
    description: 'This is a sample task created by the Docker initialization script',
    status: 'todo',
    priority: 'medium',
    projectId: firstProjectId,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'Explore the App',
    description: 'Try creating, moving, and editing tasks',
    status: 'in-progress',
    priority: 'high',
    projectId: firstProjectId,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'Complete Tutorial',
    description: 'Learn all the features of the Kanban app',
    status: 'completed',
    priority: 'low',
    projectId: firstProjectId,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print(`Created ${tasksResult.insertedIds.length} sample tasks`);

// Create indexes for better query performance
db.projects.createIndex({ userId: 1 });
db.projects.createIndex({ userId: 1, name: 1 }, { unique: true });
db.tasks.createIndex({ projectId: 1 });
db.tasks.createIndex({ projectId: 1, status: 1 });
db.tasks.createIndex({ title: 'text', description: 'text' });

print('Created indexes on projects and tasks collections');
print('Initialization complete!');
