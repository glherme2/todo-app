'use client'

import React from 'react'
import KanbanTask from './KanbanTask'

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

interface KanbanColumnProps {
  id: string
  title: string
  color: string
  tasks: Task[]
  onDragStart: (task: Task) => void
  onDragEnd: () => void
  onDrop: (columnId: string) => void
  draggedTask: Task | null
  syncingTasks?: Set<string>
}

export default function KanbanColumn({
  id,
  title,
  color,
  tasks,
  onDragStart,
  onDragEnd,
  onDrop,
  draggedTask,
  syncingTasks,
}: KanbanColumnProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    onDrop(id)
  }

  const isDragOver = draggedTask && draggedTask.status !== id

  return (
    <div className="flex flex-col w-72 lg:w-80 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm h-full">
      {/* Column Header */}
      <div className={`flex-shrink-0 px-4 py-3 rounded-t-lg border-b border-gray-200 dark:border-gray-700 ${color}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm lg:text-base">
            {title}
          </h3>
          <span className="bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-medium px-2 py-1 rounded-full min-w-[1.5rem] text-center">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Column Content - Scrollable */}
      <div
        className={`flex-1 p-3 space-y-3 overflow-y-auto transition-colors ${
          isDragOver ? 'bg-blue-50 dark:bg-blue-900/20' : ''
        }`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        style={{ minHeight: '300px', maxHeight: 'calc(100vh - 250px)' }}
      >
        {tasks.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-center">
            <div className="text-gray-400 dark:text-gray-500 text-sm">
              {isDragOver ? (
                <div className="space-y-1">
                  <div>📋</div>
                  <div>Drop task here</div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-2xl">📝</div>
                  <div>No tasks yet</div>
                  <div className="text-xs text-gray-300 dark:text-gray-600">
                    Tasks will appear here
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          tasks.map((task) => (
            <KanbanTask
              key={task.id}
              task={task}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              isDragging={draggedTask?.id === task.id}
              isSyncing={syncingTasks?.has(task.id)}
            />
          ))
        )}
        
        {/* Add some bottom padding for better scroll experience */}
        <div className="h-4"></div>
      </div>
    </div>
  )
}