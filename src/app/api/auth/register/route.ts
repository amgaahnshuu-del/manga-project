import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/password';
import { generateToken } from '@/lib/jwt';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        errorResponse('Email and password are required'),
        { status: HTTP_STATUS.BAD_REQUEST }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        errorResponse('User already exists'),
        { status: HTTP_STATUS.CONFLICT }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'USER',
      },
    });

    // Create default FREE subscription
    await prisma.subscription.create({
      data: {
        userId: user.id,
        plan: 'FREE',
      },
    });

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
        'User registered successfully'
      ),
      { status: HTTP_STATUS.CREATED }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      errorResponse('Internal server error, ' + (error as Error).message),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}
