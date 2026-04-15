import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth, withAuth } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, HTTP_STATUS } from '@/lib/response';
import { TokenPayload } from '@/lib/jwt';

async function handleGetDetail(
  _request: NextRequest,
  _user: TokenPayload,
  params: { id: string }
) {
  try {
    const { id } = params;

    const manga = await prisma.manga.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        chapters: {
          where: { deletedAt: null },
          orderBy: { orderIndex: 'asc' },
          select: { id: true, title: true, orderIndex: true },
        },
      },
    });

    if (!manga) {
      return NextResponse.json(
        errorResponse('Manga not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    return NextResponse.json(
      successResponse({
        manga,
      })
    );
  } catch (error) {
    console.error('Get manga detail error:', error);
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
    handleGetDetail(req, user, resolvedParams)
  );
}

async function handleUpdateManga(
  request: NextRequest,
  _user: TokenPayload,
  params: { id: string }
) {
  try {
    const { id } = params;
    const { title, description, author, coverImage } = await request.json();

    const existingManga = await prisma.manga.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!existingManga) {
      return NextResponse.json(
        errorResponse('Manga not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    const updatedManga = await prisma.manga.update({
      where: { id },
      data: {
        title: title || existingManga.title,
        description: description !== undefined ? description : existingManga.description,
        author: author !== undefined ? author : existingManga.author,
        coverImage: coverImage !== undefined ? coverImage : existingManga.coverImage,
      },
    });

    return NextResponse.json(
      successResponse({
        manga: updatedManga,
        message: 'Manga updated successfully',
      })
    );
  } catch (error) {
    console.error('Update manga error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

async function handleDeleteManga(
  _request: NextRequest,
  _user: TokenPayload,
  params: { id: string }
) {
  try {
    const { id } = params;

    const existingManga = await prisma.manga.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!existingManga) {
      return NextResponse.json(
        errorResponse('Manga not found'),
        { status: HTTP_STATUS.NOT_FOUND }
      );
    }

    const deletedAt = new Date();

    await prisma.$transaction([
      prisma.chapter.updateMany({
        where: {
          mangaId: id,
          deletedAt: null,
        },
        data: { deletedAt },
      }),
      prisma.manga.update({
        where: { id },
        data: { deletedAt },
      }),
    ]);

    return NextResponse.json(
      successResponse({
        message: 'Manga deleted successfully',
      })
    );
  } catch (error) {
    console.error('Delete manga error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  return withAdminAuth(request, (req, user) =>
    handleUpdateManga(req, user, resolvedParams)
  );
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  return withAdminAuth(request, (req, user) =>
    handleDeleteManga(req, user, resolvedParams)
  );
}
