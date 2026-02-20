import mongoose from 'mongoose'

export interface IUser {
  email: string
  passwordHash: string
  theme: 'light' | 'dark'
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new mongoose.Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [60, 'Password hash must be bcrypt format'],
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
)

// No need for additional index since unique: true already creates one

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
