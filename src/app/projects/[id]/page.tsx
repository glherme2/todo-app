'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useProjects } from '@/hooks/useProjects'
import KanbanBoard from '@/components/kanban/KanbanBoard'

interface Project {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

export default function ProjectDetailPage() {
  const params = useParams()
  const { projects, setCurrentProject } = useProjects()
  const [project, setProject] = useState<Project | null>(null)

  useEffect(() => {
    const projectId = params?.id as string
    if (projectId && projects.length > 0) {
      const foundProject = projects.find((p) => p.id === projectId)
      if (foundProject) {
        setProject(foundProject)
        setCurrentProject(foundProject)
      }
    }
  }, [params?.id, projects, setCurrentProject])

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500 dark:text-gray-400">
          Loading project...
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-800">
      {/* Project Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 lg:px-6 py-4">
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
            {project.name}
          </h1>
          {project.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm lg:text-base">
              {project.description}
            </p>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard projectId={project.id} />
      </div>
    </div>
  )
}