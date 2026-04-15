import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';
import { TokenPayload } from '@/lib/jwt';

async function handleGetChapterDetail(
  _request: NextRequest,
  user: TokenPayload,
  params: { id: string }
) {
  try {
    const { id } = params;

    // Get chapter
    const chapter = await prisma.chapter.findUnique({
      where: { id },
      include: {
        manga: true,
      },
    });

    if (!chapter || chapter.deletedAt || chapter.manga.deletedAt) {
      return NextResponse.json(
        errorResponse('Chapter not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    if (user.role !== 'ADMIN') {
      const subscription = await prisma.subscription.findUnique({
        where: { userId: user.userId },
      });

      if (!subscription) {
        return NextResponse.json(
          errorResponse('Subscription not found'),
          { status: HTTP_STATUS.NOT_FOUND }
        );
      }

      if (subscription.plan === 'FREE' && chapter.orderIndex > 2) {
        return NextResponse.json(
          errorResponse('Access denied - Premium required for this chapter'),
          { status: HTTP_STATUS.FORBIDDEN }
        );
      }
    }

    return NextResponse.json(
      successResponse({
        chapter,
      })
    );
  } catch (error) {
    console.error('Get chapter detail error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  return withAuth(request, (req, user) =>
    handleGetChapterDetail(req, user, resolvedParams)
  );
}
