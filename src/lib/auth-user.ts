import { NextRequest } from 'next/server'
import { verifyToken } from './auth'

export interface AuthUser {
  userId: string
  email: string
}

export function getCurrentUser(request: NextRequest): AuthUser | null {
  try {
    const token = request.cookies.get('session_token')?.value
    if (!token) return null
    
    const payload = verifyToken(token)
    return {
      userId: payload.userId,
      email: payload.email,
    }
  } catch {
    return null
  }
}
