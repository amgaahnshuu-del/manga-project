import { NextRequest, NextResponse } from 'next/server';
import { TokenPayload } from '@/lib/jwt';
import { withAuth } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';

async function GET(_request: NextRequest, user: TokenPayload) {
  try {
    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      include: {
        subscription: true,
      },
    });

    if (!userData) {
      return NextResponse.json(
        errorResponse('User not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    return NextResponse.json(
      successResponse({
        user: {
          id: userData.id,
          email: userData.email,
          name: userData.name,
          role: userData.role,
        },
        subscription: userData.subscription,
      })
    );
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function POST(request: NextRequest) {
  return withAuth(request, GET);
}
