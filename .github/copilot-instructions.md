# Manga Subscription Platform - Backend Setup Guide

## Project Overview
A subscription-based manga reading platform built with Next.js, Prisma, and MySQL. Features include user authentication, role-based access control, subscription tiers, and manga/chapter management.

## Technology Stack
- **Framework**: Next.js 16 with TypeScript
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcryptjs for hashing
- **Styling**: Tailwind CSS

## Setup Instructions

### 1. Environment Configuration
Copy the `.env.local` file and configure with your MySQL database:

```env
DATABASE_URL="mysql://user:password@localhost:3306/manga_db"
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

### 2. Initialize Prisma
Run Prisma migration to create database tables:

```bash
npx prisma migrate dev --name init
```

### 3. Generate Prisma Client
```bash
npx prisma generate
```

### 4. Run Development Server
```bash
npm run dev
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### User
- `POST /api/users/me` - Get current user profile (requires auth)
- `GET /api/users` - Get all users (Admin only)

### Subscription
- `GET /api/subscriptions/current` - Get current subscription (requires auth)
- `PUT /api/subscriptions/current` - Upgrade subscription (requires auth)

### Manga
- `GET /api/manga` - List all manga with pagination
- `POST /api/manga` - Create new manga (Admin only)
- `GET /api/manga/[id]` - Get manga details
- `PUT /api/manga/[id]` - Update manga (Admin only)
- `DELETE /api/manga/[id]` - Delete manga (Admin only)

### Chapters
- `GET /api/chapters?mangaId=[id]&page=[page]` - Get chapters with subscription check
- `POST /api/chapters` - Create chapter (Admin only)
- `GET /api/chapters/[id]` - Get chapter details with subscription check

## Access Control Rules
- **FREE Users**: Can preview first 2 chapters of any manga
- **PREMIUM Users**: Full access to all chapters
- **ADMIN Users**: Complete access to create/manage manga and chapters

## Database Schema

### Entities
- **User**: User account with role and email
- **Role**: USER or ADMIN
- **Subscription**: User subscription tier (FREE or PREMIUM)
- **Manga**: Manga series information
- **Chapter**: Individual chapters with order and content

### Relationships
- User → Subscription (1:1)
- User → Role (many:1)
- Manga → Chapter (1:many)

## Authentication Flow
1. User registers with email and password
2. Password is hashed with bcryptjs (10 rounds)
3. User receives JWT token valid for 7 days
4. Token must be sent in `Authorization: Bearer <token>` header for protected routes
5. Server verifies token and user role for access control

## Development Notes
- All soft-deletes are supported with `deletedAt` field
- Timestamps (createdAt, updatedAt) are automatically managed
- Middleware handles auth and role-based access
- Pagination implemented for manga and chapters lists
- Free tier limited to 2 chapters per manga preview

## Testing the API
Use curl or Postman:

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get Profile (replace TOKEN)
curl -X POST http://localhost:3000/api/users/me \
  -H "Authorization: Bearer TOKEN"
```

## Next Steps
1. Set up MySQL database locally or use a cloud provider
2. Configure DATABASE_URL in .env.local
3. Run migrations with `npx prisma migrate dev`
4. Test API endpoints
5. Deploy to production (Vercel recommended for Next.js)
