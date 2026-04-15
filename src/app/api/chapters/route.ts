import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth, withAuth } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';
import { TokenPayload } from '@/lib/jwt';

const CHAPTERS_PER_PAGE = 10;

// Get chapters for a manga with subscription check
async function handleGetChapters(request: NextRequest, user: TokenPayload) {
  try {
    const url = new URL(request.url);
    const mangaId = url.searchParams.get('mangaId');
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const skip = (page - 1) * CHAPTERS_PER_PAGE;

    if (!mangaId) {
      return NextResponse.json(
        errorResponse('mangaId is required'),
        { status: HTTP_STATUS.BAD_REQUEST }
      );
    }

    const manga = await prisma.manga.findFirst({
      where: {
        id: mangaId,
        deletedAt: null,
      },
    });

    if (!manga) {
      return NextResponse.json(
        errorResponse('Manga not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    const total = await prisma.chapter.count({
      where: { mangaId, deletedAt: null },
    });

    let isPreview = false;
    let chapters;

    if (user.role === 'ADMIN') {
      chapters = await prisma.chapter.findMany({
        where: { mangaId, deletedAt: null },
        skip,
        take: CHAPTERS_PER_PAGE,
        orderBy: { orderIndex: 'asc' },
      });
    } else {
      const subscription = await prisma.subscription.findUnique({
        where: { userId: user.userId },
      });

      if (!subscription) {
        return NextResponse.json(
          errorResponse('Subscription not found'),
          { status: HTTP_STATUS.NOT_FOUND }
        );
      }

      if (subscription.plan === 'FREE') {
        isPreview = true;
        chapters = await prisma.chapter.findMany({
          where: { mangaId, deletedAt: null },
          take: 2,
          orderBy: { orderIndex: 'asc' },
        });
      } else {
        chapters = await prisma.chapter.findMany({
          where: { mangaId, deletedAt: null },
          skip,
          take: CHAPTERS_PER_PAGE,
          orderBy: { orderIndex: 'asc' },
        });
      }
    }

    const totalPages = Math.ceil(total / CHAPTERS_PER_PAGE);

    return NextResponse.json(
      successResponse({
        chapters,
        pagination: {
          page,
          limit: CHAPTERS_PER_PAGE,
          total,
          totalPages,
          isPreview,
        },
      })
    );
  } catch (error) {
    console.error('Get chapters error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

// Create chapter (Admin only)
async function handleCreateChapter(request: NextRequest, _user: TokenPayload) {
  try {
    const { mangaId, title, content, orderIndex } = await request.json();

    if (!mangaId || !title || orderIndex === undefined) {
      return NextResponse.json(
        errorResponse('mangaId, title, and orderIndex are required'),
        { status: HTTP_STATUS.BAD_REQUEST }
      );
    }

    // Check if manga exists
    const manga = await prisma.manga.findFirst({
      where: {
        id: mangaId,
        deletedAt: null,
      },
    });

    if (!manga) {
      return NextResponse.json(
        errorResponse('Manga not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    const chapter = await prisma.chapter.create({
      data: {
        mangaId,
        title,
        content,
        orderIndex: parseInt(orderIndex),
      },
    });

    return NextResponse.json(
      successResponse({ chapter }, 'Chapter created successfully'),
      { status: HTTP_STATUS.CREATED }
    );
  } catch (error) {
    console.error('Create chapter error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function GET(request: NextRequest) {
  return withAuth(request, handleGetChapters);
}

export async function POST(request: NextRequest) {
  return withAdminAuth(request, handleCreateChapter);
}
