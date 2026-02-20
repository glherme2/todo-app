import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import dbConnect from '@/lib/db'
import Project, { IProject } from '@/models/Project'
import Task from '@/models/Task'
import { getCurrentUser } from '@/lib/auth-user'

// Type for lean query result
type ProjectLeanDocument = IProject & {
  _id: mongoose.Types.ObjectId
  __v: number
}

// GET /api/projects/[id] - Get a specific project by ID
export async function GET(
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
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid project ID' } },
        { status: 400 }
      )
    }

    await dbConnect()

    const project = await Project.findOne({
      _id: params.id,
      userId: user.userId,
    }).lean() as ProjectLeanDocument | null

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        project: {
          id: project._id.toString(),
          name: project.name,
          description: project.description,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      },
    })
  } catch (error) {
    console.error('Get project error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

// PUT /api/projects/[id] - Update a project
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
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid project ID' } },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { name, description } = body

    // Validation
    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Project name is required' } },
        { status: 400 }
      )
    }

    if (name.length > 100) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Project name cannot exceed 100 characters' } },
        { status: 400 }
      )
    }

    await dbConnect()

    // Check if project name already exists for this user (excluding current project)
    const existingProject = await Project.findOne({
      userId: user.userId,
      name: name.trim(),
      _id: { $ne: params.id },
    })

    if (existingProject) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Project name already exists' } },
        { status: 409 }
      )
    }

    // Update project
    const project = await Project.findOneAndUpdate(
      { _id: params.id, userId: user.userId },
      {
        name: name.trim(),
        description: description?.trim() || '',
      },
      { new: true, lean: true }
    ) as ProjectLeanDocument | null

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        project: {
          id: project._id.toString(),
          name: project.name,
          description: project.description,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      },
    })
  } catch (error) {
    console.error('Update project error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

// DELETE /api/projects/[id] - Delete a project and all its tasks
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
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid project ID' } },
        { status: 400 }
      )
    }

    await dbConnect()

    // Verify project exists and user owns it
    const project = await Project.findOne({
      _id: params.id,
      userId: user.userId,
    })

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      )
    }

    // Delete all tasks associated with this project
    await Task.deleteMany({ projectId: params.id })

    // Delete the project
    await Project.deleteOne({ _id: params.id, userId: user.userId })

    return NextResponse.json({
      success: true,
      data: {
        message: 'Project and associated tasks deleted',
      },
    })
  } catch (error) {
    console.error('Delete project error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}