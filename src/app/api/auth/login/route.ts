import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import User from '@/models/User'
import { comparePassword, signToken, setTokenCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Email and password are required' } },
        { status: 400 }
      )
    }

    await dbConnect()

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.passwordHash)
    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } },
        { status: 401 }
      )
    }

    // Generate token and set cookie
    const token = signToken({ userId: user._id.toString(), email: user.email })
    const cookie = setTokenCookie(token)

    return NextResponse.json(
      {
        success: true,
        data: {
          user: {
            id: user._id.toString(),
            email: user.email,
            theme: user.theme,
          },
        },
      },
      {
        headers: {
          'Set-Cookie': `${cookie.name}=${cookie.value}; Path=${cookie.options.path}; HttpOnly; Max-Age=${cookie.options.maxAge}; SameSite=${cookie.options.sameSite}${cookie.options.secure ? '; Secure' : ''}`,
        },
      }
    )
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
