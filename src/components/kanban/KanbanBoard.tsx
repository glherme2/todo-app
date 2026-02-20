'use client'

import React, { useEffect, useState } from 'react'
import { useTasks } from '../../hooks/useTasks'
import KanbanColumn from './KanbanColumn'
import AddTaskModal from './AddTaskModal'
import { LoadingSpinner, TaskCardSkeleton } from '../ui/LoadingSpinner'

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

interface KanbanBoardProps {
  projectId: string
}

const COLUMNS = [
  { id: 'backlog', title: 'Backlog', color: 'bg-gray-100 dark:bg-gray-800' },
  { id: 'todo', title: 'Todo', color: 'bg-blue-100 dark:bg-blue-900/30' },
  { id: 'in-progress', title: 'In Progress', color: 'bg-yellow-100 dark:bg-yellow-900/30' },
  { id: 'review', title: 'Review', color: 'bg-purple-100 dark:bg-purple-900/30' },
  { id: 'completed', title: 'Completed', color: 'bg-green-100 dark:bg-green-900/30' },
] as const

export default function KanbanBoard({ projectId }: KanbanBoardProps) {
  const { tasks, loadTasks, updateTaskOptimistic, isLoading, error, syncingTasks } = useTasks()
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)

  useEffect(() => {
    if (projectId) {
      loadTasks(projectId)
    }
  }, [projectId, loadTasks])

  const handleDragStart = (task: Task) => {
    setDraggedTask(task)
  }

  const handleDragEnd = () => {
    setDraggedTask(null)
  }

  const handleDrop = async (columnId: string) => {
    if (!draggedTask) return

    if (draggedTask.status !== columnId) {
      // Use optimistic update for instant UI feedback
      await updateTaskOptimistic(draggedTask.id, { status: columnId as Task['status'] })
    }

    setDraggedTask(null)
  }

  const getTasksForColumn = (columnId: string): Task[] => {
    return tasks.filter((task) => task.status === columnId)
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="text-red-800 dark:text-red-200 font-medium">
            Error loading tasks
          </div>
          <div className="text-red-600 dark:text-red-400 text-sm mt-1">
            {error}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-800">
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between px-4 lg:px-6 py-4">
            <h2 className="text-lg lg:text-xl font-semibold text-gray-900 dark:text-white">
              Tasks
            </h2>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <span className="hidden sm:inline">+ Add Task</span>
              <span className="sm:hidden">+</span>
            </button>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          {isLoading ? (
            <div className="flex gap-4 lg:gap-6 p-4 lg:p-6 min-w-max h-full">
              {COLUMNS.map((column) => (
                <div key={column.id} className="w-72 lg:w-80 flex-shrink-0">
                  <div className={`${column.color} rounded-lg p-4 h-full`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {column.title}
                      </h3>
                      <div className="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded animate-pulse" />
                    </div>
                    <div className="space-y-3">
                      <TaskCardSkeleton />
                      <TaskCardSkeleton />
                      <TaskCardSkeleton />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-4 lg:gap-6 p-4 lg:p-6 min-w-max h-full">
              {COLUMNS.map((column) => (
                <KanbanColumn
                  key={column.id}
                  id={column.id}
                  title={column.title}
                  color={column.color}
                  tasks={getTasksForColumn(column.id)}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDrop={handleDrop}
                  draggedTask={draggedTask}
                  syncingTasks={syncingTasks}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        projectId={projectId}
      />
    </>
  )
}