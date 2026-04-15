import { NextRequest, NextResponse } from 'next/server';
import { extractToken, TokenPayload, verifyToken } from './jwt';
import { errorResponse, HTTP_STATUS } from './response';

type AuthenticatedHandler = (
  req: NextRequest,
  user: TokenPayload
) => Promise<NextResponse> | NextResponse;

function unauthorizedResponse(message: string) {
  return NextResponse.json(errorResponse(message), {
    status: HTTP_STATUS.UNAUTHORIZED,
  });
}

function forbiddenResponse(message: string) {
  return NextResponse.json(errorResponse(message), {
    status: HTTP_STATUS.FORBIDDEN,
  });
}

export async function withAuth(
  request: NextRequest,
  handler: AuthenticatedHandler
) {
  try {
    const authHeader = request.headers.get('Authorization');
    const token = extractToken(authHeader || '');

    if (!token) {
      return unauthorizedResponse('Missing authorization token');
    }

    const user = verifyToken(token);
    if (!user) {
      return unauthorizedResponse('Invalid or expired token');
    }

    return await handler(request, user);
  } catch {
    return unauthorizedResponse('Authentication failed');
  }
}

export function withRole(
  allowedRoles: TokenPayload['role'][],
  handler: AuthenticatedHandler
): AuthenticatedHandler {
  return async (request: NextRequest, user: TokenPayload) => {
    if (!allowedRoles.includes(user.role)) {
      return forbiddenResponse('Access denied');
    }

    return handler(request, user);
  };
}

export async function withAdminAuth(
  request: NextRequest,
  handler: AuthenticatedHandler
) {
  return withAuth(request, withRole(['ADMIN'], handler));
}
