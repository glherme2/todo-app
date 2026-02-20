import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { ProjectProvider } from '@/context/ProjectContext'
import { TaskProvider } from '@/context/TaskContext'
import MainLayout from '@/components/layout/MainLayout'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Kanban Todo App',
  description: 'A simple kanban todo application',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ErrorBoundary>
          <AuthProvider>
            <ProjectProvider>
              <TaskProvider>
                <MainLayout>
                  {children}
                </MainLayout>
              </TaskProvider>
            </ProjectProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
