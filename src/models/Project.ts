import mongoose from 'mongoose'

export interface IProject {
  name: string
  description: string
  userId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const ProjectSchema = new mongoose.Schema<IProject>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [1, 'Project name cannot be empty'],
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project must belong to a user'],
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  }
)

// Compound index for user-scoped project lookups
ProjectSchema.index({ userId: 1, name: 1 })
ProjectSchema.index({ userId: 1, updatedAt: -1 })

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema)
