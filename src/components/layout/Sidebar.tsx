'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProjects } from '@/hooks/useProjects'
import { useAuth } from '@/context/AuthContext'
import ProjectList from './ProjectList'
import CreateProjectModal from './CreateProjectModal'
import { Button } from '@/components/ui/Button'

interface SidebarProps {
  className?: string
  onCloseMobile?: () => void
}

export default function Sidebar({ className = '', onCloseMobile }: SidebarProps) {
  const router = useRouter()
  const { user, logout } = useAuth()
  const { projects, currentProject } = useProjects()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const handleProjectSelect = (project: any) => {
    // Navigate to project URL instead of just updating state
    router.push(`/projects/${project.id}`)
    onCloseMobile?.()
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <>
      <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex-shrink-0 px-4 py-5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Todo App
            </h1>
            {/* Close button for mobile */}
            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                aria-label="Close sidebar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 truncate">
            {user?.email}
          </div>
        </div>

        {/* Projects Section */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-shrink-0 px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wide">
                Projects
              </h2>
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                size="sm"
                variant="primary"
                className="text-xs"
              >
                + New
              </Button>
            </div>
          </div>

          {/* Project List - Scrollable */}
          <div className="flex-1 overflow-y-auto">
            <ProjectList
              projects={projects}
              currentProject={currentProject}
              onProjectSelect={handleProjectSelect}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            onClick={handleLogout}
            variant="secondary"
            className="w-full"
            size="sm"
          >
            Logout
          </Button>
        </div>
      </div>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  )
}