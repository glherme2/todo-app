'use client'

import React, { useState } from 'react'
import EditTaskModal from './EditTaskModal'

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

interface KanbanTaskProps {
  task: Task
  onDragStart: (task: Task) => void
  onDragEnd: () => void
  isDragging: boolean
  isSyncing?: boolean
}

const priorityColors = {
  low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  high: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
}

export default function KanbanTask({ task, onDragStart, onDragEnd, isDragging, isSyncing }: KanbanTaskProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const handleDragStart = (e: React.DragEvent) => {
    onDragStart(task)
  }

  const handleDragEnd = (e: React.DragEvent) => {
    onDragEnd()
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return null
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <>
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={() => setIsEditModalOpen(true)}
        className={`
          bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 cursor-move
          hover:shadow-md transition-all duration-200
          ${isDragging ? 'opacity-50 rotate-2 scale-95' : 'hover:scale-[1.02]'}
        `}
      >
        {/* Priority Badge and Sync Indicator */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${priorityColors[task.priority]}`}>
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
            </span>
            {isSyncing && (
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 border border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs text-blue-600 dark:text-blue-400">Syncing...</span>
              </div>
            )}
          </div>
          {task.dueDate && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>

        {/* Task Title */}
        <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-1 line-clamp-2">
          {task.title}
        </h4>

        {/* Task Description */}
        {task.description && (
          <p className="text-gray-600 dark:text-gray-400 text-xs mb-2 line-clamp-3">
            {task.description}
          </p>
        )}

        {/* Task Footer */}
        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
          <span>#{task.id.slice(-6)}</span>
          <span>{new Date(task.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <EditTaskModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        task={task}
      />
    </>
  )
}