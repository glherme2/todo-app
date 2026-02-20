'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useProjects } from '@/hooks/useProjects'

export default function ProjectsPage() {
  const router = useRouter()
  const { projects, isLoading } = useProjects()

  useEffect(() => {
    if (!isLoading && projects.length > 0) {
      // Redirect to first project
      router.push(`/projects/${projects[0].id}`)
    }
  }, [projects, isLoading, router])

  if (isLoading) {
    return (
      <div className="h-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading projects...</p>
        </div>
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <div className="h-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="text-6xl mb-6">📋</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome to Todo App
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Get started by creating your first project. Organize your tasks with our 
            intuitive Kanban board and stay productive.
          </p>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              💡 <strong>Tip:</strong> Use the sidebar to create and manage your projects
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-3"></div>
        <p className="text-gray-600 dark:text-gray-400 text-sm">Redirecting to project...</p>
      </div>
    </div>
  )
}