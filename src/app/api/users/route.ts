import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { TokenPayload } from '@/lib/jwt';
import { withAdminAuth } from '@/lib/middleware';
import { errorResponse, HTTP_STATUS, successResponse } from '@/lib/response';

async function handleGetUsers(_request: NextRequest, _user: TokenPayload) {
  try {
    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        subscription: {
          select: {
            plan: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(successResponse({ users }), {
      status: HTTP_STATUS.OK,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      errorResponse('Failed to fetch users'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function GET(request: NextRequest) {
  return withAdminAuth(request, handleGetUsers);
}
