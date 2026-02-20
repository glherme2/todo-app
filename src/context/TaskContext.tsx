'use client'

import React, { createContext, useContext, useState, useCallback } from 'react'

interface Task {
  id: string
  title: string
  description: string
  status: 'backlog' | 'todo' | 'in-progress' | 'review' | 'completed'
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  projectId: string
  createdAt: string
  updatedAt: string
}

interface TaskState {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  syncingTasks: Set<string> // Track which tasks are being synced
}

interface TaskContextType extends TaskState {
  loadTasks: (projectId: string, filters?: TaskFilters) => Promise<void>
  createTask: (taskData: CreateTaskData) => Promise<Task>
  updateTask: (id: string, updates: Partial<UpdateTaskData>) => Promise<Task>
  updateTaskOptimistic: (id: string, updates: Partial<UpdateTaskData>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  clearTasks: () => void
  clearError: () => void
}

interface TaskFilters {
  status?: string
  priority?: string
  search?: string
}

interface CreateTaskData {
  title: string
  description?: string
  status?: string
  priority?: string
  projectId: string
  dueDate?: string
}

interface UpdateTaskData {
  title?: string
  description?: string
  status?: string
  priority?: string
  dueDate?: string
}

const TaskContext = createContext<TaskContextType | null>(null)

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TaskState>({
    tasks: [],
    isLoading: false,
    error: null,
    syncingTasks: new Set(),
  })

  const loadTasks = useCallback(async (projectId: string, filters: TaskFilters = {}) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const searchParams = new URLSearchParams({ projectId })
      
      if (filters.status) searchParams.append('status', filters.status)
      if (filters.priority) searchParams.append('priority', filters.priority)
      if (filters.search) searchParams.append('search', filters.search)

      const response = await fetch(`/api/tasks?${searchParams.toString()}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to load tasks')
      }

      setState((prev) => ({
        ...prev,
        tasks: data.data.tasks,
        isLoading: false,
      }))
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load tasks',
      }))
    }
  }, [])

  const createTask = useCallback(async (taskData: CreateTaskData): Promise<Task> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to create task')
      }

      const newTask = data.data.task

      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
        isLoading: false,
      }))

      return newTask
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create task',
      }))
      throw error
    }
  }, [])

  const updateTask = useCallback(async (id: string, updates: Partial<UpdateTaskData>): Promise<Task> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to update task')
      }

      const updatedTask = data.data.task

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) => (task.id === id ? updatedTask : task)),
        isLoading: false,
      }))

      return updatedTask
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to update task',
      }))
      throw error
    }
  }, [])

  // Optimistic update: Update UI immediately, then sync with server
  const updateTaskOptimistic = useCallback(async (id: string, updates: Partial<UpdateTaskData>): Promise<void> => {
    // Find the original task
    const originalTask = state.tasks.find(task => task.id === id)
    if (!originalTask) return

    // Update UI immediately (optimistic update)
    setState((prev) => {
      const newSyncingTasks = new Set(prev.syncingTasks)
      newSyncingTasks.add(id)
      
      return {
        ...prev,
        tasks: prev.tasks.map((task) => 
          task.id === id 
            ? { 
                ...task, 
                // Safely apply updates with proper type casting
                ...(updates.title && { title: updates.title }),
                ...(updates.description !== undefined && { description: updates.description }),
                ...(updates.status && { status: updates.status as Task['status'] }),
                ...(updates.priority && { priority: updates.priority as Task['priority'] }),
                ...(updates.dueDate !== undefined && { dueDate: updates.dueDate }),
                updatedAt: new Date().toISOString() 
              }
            : task
        ),
        syncingTasks: newSyncingTasks,
        error: null
      }
    })

    try {
      // Make API call in background
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to update task')
      }

      // Update with server response (ensures data consistency)
      const serverTask = data.data.task
      setState((prev) => {
        const newSyncingTasks = new Set(prev.syncingTasks)
        newSyncingTasks.delete(id)
        
        return {
          ...prev,
          tasks: prev.tasks.map((task) => (task.id === id ? serverTask : task)),
          syncingTasks: newSyncingTasks,
        }
      })

    } catch (error) {
      // Revert optimistic update on error
      setState((prev) => {
        const newSyncingTasks = new Set(prev.syncingTasks)
        newSyncingTasks.delete(id)
        
        return {
          ...prev,
          tasks: prev.tasks.map((task) => (task.id === id ? originalTask : task)),
          syncingTasks: newSyncingTasks,
          error: error instanceof Error ? error.message : 'Failed to update task',
        }
      })
      
      // Show error feedback to user
      console.error('Failed to update task:', error)
      
      // You could add a toast notification here if needed
      // For now, we'll just log the error and show it in the error state
    }
  }, [state.tasks])

  const deleteTask = useCallback(async (id: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to delete task')
      }

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((task) => task.id !== id),
        isLoading: false,
      }))
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to delete task',
      }))
      throw error
    }
  }, [])

  const clearTasks = useCallback(() => {
    setState((prev) => ({ ...prev, tasks: [] }))
  }, [])

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }))
  }, [])

  return (
    <TaskContext.Provider
      value={{
        ...state,
        loadTasks,
        createTask,
        updateTask,
        updateTaskOptimistic,
        deleteTask,
        clearTasks,
        clearError,
      }}
    >
      {children}
    </TaskContext.Provider>
  )
}

export function useTasks() {
  const context = useContext(TaskContext)
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider')
  }
  return context
}