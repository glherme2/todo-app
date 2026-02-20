import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import dbConnect from '@/lib/db'
import Task, { ITask } from '@/models/Task'
import Project from '@/models/Project'
import { getCurrentUser } from '@/lib/auth-user'

// Type for lean query result
type TaskLeanDocument = ITask & {
  _id: mongoose.Types.ObjectId
  __v: number
}

// PUT /api/tasks/[id] - Update a task
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUser(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid task ID' } },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { title, description, status, priority, dueDate } = body

    await dbConnect()

    // Get the task and verify ownership
    const task = await Task.findById(params.id).populate('projectId')
    
    if (!task) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } },
        { status: 404 }
      )
    }

    // Verify user owns the project that contains this task
    const project = await Project.findOne({
      _id: task.projectId,
      userId: user.userId,
    })

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } },
        { status: 404 }
      )
    }

    // Validation for title if provided
    if (title !== undefined) {
      if (!title || title.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: { code: 'VALIDATION_ERROR', message: 'Task title is required' } },
          { status: 400 }
        )
      }

      if (title.length > 200) {
        return NextResponse.json(
          { success: false, error: { code: 'VALIDATION_ERROR', message: 'Task title cannot exceed 200 characters' } },
          { status: 400 }
        )
      }
    }

    // Build update object with only provided fields
    const updateFields: any = {}
    
    if (title !== undefined) updateFields.title = title.trim()
    if (description !== undefined) updateFields.description = description?.trim() || ''
    if (status !== undefined) updateFields.status = status
    if (priority !== undefined) updateFields.priority = priority
    if (dueDate !== undefined) updateFields.dueDate = dueDate ? new Date(dueDate) : null

    // Update task
    const updatedTask = await Task.findByIdAndUpdate(
      params.id,
      updateFields,
      { new: true, lean: true }
    ) as TaskLeanDocument | null

    if (!updatedTask) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        task: {
          id: updatedTask._id.toString(),
          title: updatedTask.title,
          description: updatedTask.description,
          status: updatedTask.status,
          priority: updatedTask.priority,
          dueDate: updatedTask.dueDate,
          projectId: updatedTask.projectId.toString(),
          createdAt: updatedTask.createdAt,
          updatedAt: updatedTask.updatedAt,
        },
      },
    })
  } catch (error) {
    console.error('Update task error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

// DELETE /api/tasks/[id] - Delete a task
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUser(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid task ID' } },
        { status: 400 }
      )
    }

    await dbConnect()

    // Get the task and verify ownership
    const task = await Task.findById(params.id)
    
    if (!task) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } },
        { status: 404 }
      )
    }

    // Verify user owns the project that contains this task
    const project = await Project.findOne({
      _id: task.projectId,
      userId: user.userId,
    })

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } },
        { status: 404 }
      )
    }

    // Delete the task
    await Task.deleteOne({ _id: params.id })

    return NextResponse.json({
      success: true,
      data: {
        message: 'Task deleted',
      },
    })
  } catch (error) {
    console.error('Delete task error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}