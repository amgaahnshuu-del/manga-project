import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';
import { TokenPayload } from '@/lib/jwt';
import { withAdminAuth } from '@/lib/middleware';

// Pagination helper
const MANGAS_PER_PAGE = 10;
const MAX_MANGAS_PER_PAGE = 100;

function parsePositiveInt(value: string | null, fallback: number, max: number) {
  const parsed = Number.parseInt(value || '', 10);

  if (Number.isNaN(parsed) || parsed < 1) {
    return fallback;
  }

  return Math.min(parsed, max);
}

// Get all manga with pagination
async function handleGetManga(request: NextRequest, _user: TokenPayload) {
  try {
    const url = new URL(request.url);
    const page = parsePositiveInt(
      url.searchParams.get('page'),
      1,
      Number.MAX_SAFE_INTEGER
    );
    const limit = parsePositiveInt(
      url.searchParams.get('limit'),
      MANGAS_PER_PAGE,
      MAX_MANGAS_PER_PAGE
    );
    const skip = (page - 1) * limit;

    const [mangas, total] = await Promise.all([
      prisma.manga.findMany({
        skip,
        take: limit,
        where: { deletedAt: null },
        include: {
          chapters: {
            where: { deletedAt: null },
            select: { id: true, title: true, orderIndex: true },
          },
        },
      }),
      prisma.manga.count({ where: { deletedAt: null } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      successResponse({
        mangas,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      })
    );
  } catch (error) {
    console.error('Get manga list error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

// Create manga (Admin only)
async function handleCreateManga(
  request: NextRequest,
  user: TokenPayload
) {
  try {
    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        errorResponse('Access denied - Admin only'),
        { status: HTTP_STATUS.FORBIDDEN }
      );
    }

    const { title, description, author, coverImage } = await request.json();

    if (!title) {
      return NextResponse.json(
        errorResponse('Title is required'),
        { status: HTTP_STATUS.BAD_REQUEST }
      );
    }

    const manga = await prisma.manga.create({
      data: {
        title,
        description,
        author,
        coverImage,
      },
    });

    return NextResponse.json(
      successResponse({ manga }, 'Manga created successfully'),
      { status: HTTP_STATUS.CREATED }
    );
  } catch (error) {
    console.error('Create manga error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function GET(request: NextRequest) {
  return withAuth(request, handleGetManga);
}

export async function POST(request: NextRequest) {
  return withAdminAuth(request, handleCreateManga);
}
