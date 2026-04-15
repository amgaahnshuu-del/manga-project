import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { comparePasswords } from '@/lib/password';
import { generateToken } from '@/lib/jwt';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        errorResponse('Email and password are required'),
        { status: HTTP_STATUS.BAD_REQUEST }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        errorResponse('Invalid credentials'),
        { status: HTTP_STATUS.UNAUTHORIZED }
      );
    }

    // Compare passwords
    const passwordMatch = await comparePasswords(password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        errorResponse('Invalid credentials'),
        { status: HTTP_STATUS.UNAUTHORIZED }
      );
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json(
      successResponse(
        {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
          token,
        },
        'Login successful'
      ),
      { status: HTTP_STATUS.OK }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      errorResponse('Internal server error, ' + (error as Error).message),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}
