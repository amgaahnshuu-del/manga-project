import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';
import { TokenPayload } from '@/lib/jwt';

async function handleGet(request: NextRequest, user: TokenPayload) {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: user.userId },
    });

    if (!subscription) {
      return NextResponse.json(
        errorResponse('Subscription not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    return NextResponse.json(
      successResponse({
        subscription,
      })
    );
  } catch (error) {
    console.error('Get subscription error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function GET(request: NextRequest) {
  return withAuth(request, handleGet);
}

// PUT for upgrading subscription
async function handleUpgrade(
  request: NextRequest,
  user: TokenPayload
) {
  try {
    const { plan } = await request.json();

    if (!plan || !['FREE', 'PREMIUM'].includes(plan)) {
      return NextResponse.json(
        errorResponse('Invalid subscription plan'),
        { status: HTTP_STATUS.BAD_REQUEST }
      );
    }

    const subscription = await prisma.subscription.update({
      where: { userId: user.userId },
      data: {
        plan,
      },
    });

    return NextResponse.json(
      successResponse(
        { subscription },
        'Subscription upgraded successfully'
      )
    );
  } catch (error) {
    console.error('Upgrade subscription error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function PUT(request: NextRequest) {
  return withAuth(request, handleUpgrade);
}
