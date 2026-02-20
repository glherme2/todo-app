import mongoose from 'mongoose'

export interface ITask {
  title: string
  description: string
  status: 'backlog' | 'todo' | 'in-progress' | 'review' | 'completed'
  priority: 'low' | 'medium' | 'high'
  projectId: mongoose.Types.ObjectId
  dueDate?: Date
  createdAt: Date
  updatedAt: Date
}

const TaskSchema = new mongoose.Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['backlog', 'todo', 'in-progress', 'review', 'completed'],
      required: [true, 'Status is required'],
      default: 'backlog',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Task must belong to a project'],
      index: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'tasks',
  }
)

// Compound index for project-scoped task queries
TaskSchema.index({ projectId: 1, status: 1 })
TaskSchema.index({ projectId: 1, priority: 1 })
TaskSchema.index({ projectId: 1, createdAt: -1 })

// Text index for search functionality
TaskSchema.index({ title: 'text', description: 'text' })

export default mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema)