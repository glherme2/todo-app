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

// GET /api/tasks - List tasks for a project with optional filtering
export async function GET(request: NextRequest) {
  try {
    const user = getCurrentUser(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const url = new URL(request.url)
    const projectId = url.searchParams.get('projectId')
    const status = url.searchParams.get('status')
    const priority = url.searchParams.get('priority')
    const search = url.searchParams.get('search')

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'projectId is required' } },
        { status: 400 }
      )
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid project ID' } },
        { status: 400 }
      )
    }

    await dbConnect()

    // Verify user owns the project
    const project = await Project.findOne({
      _id: projectId,
      userId: user.userId,
    })

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      )
    }

    // Build query
    const query: any = { projectId }

    if (status) {
      query.status = status
    }

    if (priority) {
      query.priority = priority
    }

    if (search) {
      query.$text = { $search: search }
    }

    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .lean() as TaskLeanDocument[]

    return NextResponse.json({
      success: true,
      data: {
        tasks: tasks.map((task) => ({
          id: task._id.toString(),
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate,
          projectId: task.projectId.toString(),
          createdAt: task.createdAt,
          updatedAt: task.updatedAt,
        })),
      },
    })
  } catch (error) {
    console.error('List tasks error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const user = getCurrentUser(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { title, description, status, priority, projectId, dueDate } = body

    // Validation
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

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Valid project ID is required' } },
        { status: 400 }
      )
    }

    await dbConnect()

    // Verify user owns the project
    const project = await Project.findOne({
      _id: projectId,
      userId: user.userId,
    })

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      )
    }

    // Create task
    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || '',
      status: status || 'backlog',
      priority: priority || 'medium',
      projectId,
      dueDate: dueDate ? new Date(dueDate) : null,
    })

    return NextResponse.json(
      {
        success: true,
        data: {
          task: {
            id: task._id.toString(),
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate,
            projectId: task.projectId.toString(),
            createdAt: task.createdAt,
            updatedAt: task.updatedAt,
          },
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create task error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}