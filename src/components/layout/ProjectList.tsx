'use client'

import React from 'react'

interface Project {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

interface ProjectListProps {
  projects: Project[]
  currentProject: Project | null
  onProjectSelect: (project: Project) => void
}

export default function ProjectList({ projects, currentProject, onProjectSelect }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <div className="p-4">
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🚀</div>
          <div className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">
            No projects yet
          </div>
          <div className="text-gray-400 dark:text-gray-500 text-xs leading-relaxed">
            Create your first project to get<br />started with organizing your tasks
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-2">
      {projects.map((project) => (
        <button
          key={project.id}
          onClick={() => onProjectSelect(project)}
          className={`
            w-full text-left p-3 rounded-lg mb-2 transition-all duration-200 group
            hover:bg-gray-100 dark:hover:bg-gray-800 hover:shadow-sm
            ${
              currentProject?.id === project.id
                ? 'bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 shadow-sm'
                : 'border border-transparent'
            }
          `}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900 dark:text-white text-sm truncate">
                {project.name}
              </div>
              {project.description && (
                <div className="text-gray-500 dark:text-gray-400 text-xs mt-1 line-clamp-2">
                  {project.description}
                </div>
              )}
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {new Date(project.updatedAt).toLocaleDateString()}
              </div>
            </div>
            {currentProject?.id === project.id && (
              <div className="ml-2 text-blue-500 dark:text-blue-400">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
        </button>
      ))}
      
      {/* Add some bottom padding for better scroll experience */}
      <div className="h-4"></div>
    </div>
  )
}