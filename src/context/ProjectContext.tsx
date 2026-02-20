'use client'

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

interface Project {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

interface ProjectState {
  projects: Project[]
  currentProject: Project | null
  isLoading: boolean
  error: string | null
}

interface ProjectContextType extends ProjectState {
  loadProjects: () => Promise<void>
  createProject: (name: string, description?: string) => Promise<Project>
  updateProject: (id: string, name: string, description?: string) => Promise<Project>
  deleteProject: (id: string) => Promise<void>
  setCurrentProject: (project: Project | null) => void
  clearError: () => void
}

const ProjectContext = createContext<ProjectContextType | null>(null)

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProjectState>({
    projects: [],
    currentProject: null,
    isLoading: false,
    error: null,
  })

  const loadProjects = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch('/api/projects')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to load projects')
      }

      setState((prev) => ({
        ...prev,
        projects: data.data.projects,
        isLoading: false,
      }))
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load projects',
      }))
    }
  }, [])

  const createProject = useCallback(async (name: string, description?: string): Promise<Project> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to create project')
      }

      const newProject = data.data.project

      setState((prev) => ({
        ...prev,
        projects: [newProject, ...prev.projects],
        isLoading: false,
      }))

      return newProject
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create project',
      }))
      throw error
    }
  }, [])

  const updateProject = useCallback(async (id: string, name: string, description?: string): Promise<Project> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to update project')
      }

      const updatedProject = data.data.project

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? updatedProject : p)),
        currentProject: prev.currentProject?.id === id ? updatedProject : prev.currentProject,
        isLoading: false,
      }))

      return updatedProject
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to update project',
      }))
      throw error
    }
  }, [])

  const deleteProject = useCallback(async (id: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to delete project')
      }

      setState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        currentProject: prev.currentProject?.id === id ? null : prev.currentProject,
        isLoading: false,
      }))
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to delete project',
      }))
      throw error
    }
  }, [])

  const setCurrentProject = useCallback((project: Project | null) => {
    setState((prev) => ({ ...prev, currentProject: project }))
  }, [])

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }))
  }, [])

  // Load projects on mount
  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  return (
    <ProjectContext.Provider
      value={{
        ...state,
        loadProjects,
        createProject,
        updateProject,
        deleteProject,
        setCurrentProject,
        clearError,
      }}
    >
      {children}
    </ProjectContext.Provider>
  )
}

export function useProjects() {
  const context = useContext(ProjectContext)
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider')
  }
  return context
}