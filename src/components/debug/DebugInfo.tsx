'use client'

import React from 'react'
import { useAuth } from '@/context/AuthContext'
import { usePathname } from 'next/navigation'

export default function DebugInfo() {
  const { user, isLoading, error } = useAuth()
  const pathname = usePathname()
  
  return (
    <div className="fixed top-0 right-0 bg-black text-white p-2 text-xs z-50 max-w-xs">
      <div>Path: {pathname}</div>
      <div>User: {user ? user.email : 'null'}</div>
      <div>Loading: {isLoading ? 'true' : 'false'}</div>
      <div>Error: {error || 'none'}</div>
    </div>
  )
}