import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import dbConnect from '@/lib/db'
import Project, { IProject } from '@/models/Project'
import { getCurrentUser } from '@/lib/auth-user'

// Type for lean query result
type ProjectLeanDocument = IProject & {
  _id: mongoose.Types.ObjectId
  __v: number
}

// GET /api/projects - List all projects for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const user = getCurrentUser(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    await dbConnect()

    const projects = await Project.find({ userId: user.userId })
      .sort({ updatedAt: -1 })
      .lean() as ProjectLeanDocument[]

    return NextResponse.json({
      success: true,
      data: {
        projects: projects.map((project) => ({
          id: project._id.toString(),
          name: project.name,
          description: project.description,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        })),
      },
    })
  } catch (error) {
    console.error('List projects error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

// POST /api/projects - Create a new project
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

    // Check if project name already exists for this user
    const existingProject = await Project.findOne({
      userId: user.userId,
      name: name.trim(),
    })

    if (existingProject) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Project name already exists' } },
        { status: 409 }
      )
    }

    // Create project
    const project = await Project.create({
      name: name.trim(),
      description: description?.trim() || '',
      userId: user.userId,
    })

    return NextResponse.json(
      {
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
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create project error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
