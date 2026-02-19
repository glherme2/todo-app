import { NextRequest, NextResponse } from 'next/server'
import { clearTokenCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const cookie = clearTokenCookie()

    return NextResponse.json(
      { success: true },
      {
        headers: {
          'Set-Cookie': `${cookie.name}=${cookie.value}; Path=${cookie.options.path}; HttpOnly; Max-Age=${cookie.options.maxAge}; SameSite=${cookie.options.sameSite}${cookie.options.secure ? '; Secure' : ''}`,
        },
      }
    )
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
