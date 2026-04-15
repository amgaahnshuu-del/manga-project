# Getting Started Guide - Manga Subscription Platform

## Project Setup Complete ✅

Your subscription-based manga platform has been successfully created with:

### ✅ Core Features Implemented
- **Authentication**: JWT-based user authentication with registration and login
- **Authorization**: Role-based access control (USER, ADMIN)
- **Subscriptions**: FREE and PREMIUM tier management
- **Manga Management**: Full CRUD operations for manga and chapters
- **Access Control**: Chapter access restrictions based on subscription level
- **Database**: MySQL database with Prisma ORM
- **Type Safety**: Full TypeScript support

### ✅ Completed Setup
- Next.js 16 project scaffolded
- TypeScript configured
- Tailwind CSS installed
- Prisma 5 ORM configured
- JWT authentication utilities
- Password hashing with bcryptjs
- API routes structured and ready
- Build passes with all routes registered

## Next Steps: Database Setup

### 1. Create MySQL Database

**Option A: Local MySQL Installation**
```bash
# If MySQL is already installed, create a new database
mysql -u root -p
CREATE DATABASE manga_db;
EXIT;
```

**Option B: Using Docker**
```bash
docker run --name mysql-manga -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=manga_db -p 3306:3306 -d mysql:8
```

**Option C: Cloud Database**
- MySQL on AWS RDS
- MySQL on Google Cloud SQL
- MySQL on Azure Database for MySQL
- PlanetScale (MySQL-compatible)

### 2. Update Environment Variables

Edit or create `.env.local` in the project root:

```env
DATABASE_URL="mysql://root:password@localhost:3306/manga_db"
JWT_SECRET="your-super-secret-key-change-in-production"
NODE_ENV=development
NEXTAUTH_SECRET="your-nextauth-secret"
```

Replace:
- `root` - Your MySQL username
- `password` - Your MySQL password
- `localhost` - Your MySQL host
- `manga_db` - Your database name

### 3. Run Database Migrations

```bash
# Create all database tables
npx prisma migrate dev --name init
```

This command will:
- Create all required tables (User, Subscription, Manga, Chapter)
- Set up relationships and indexes
- Generate Prisma Client

### 4. (Optional) Explore Database with Prisma Studio

```bash
# Open interactive database explorer
npx prisma studio
```

Access at `http://localhost:5555`

### 5. Start Development Server

```bash
npm run dev
```

Server runs on `http://localhost:3000`

## Testing the API

### Create Admin User (for testing)

```bash
# Register initial admin user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!",
    "name": "Admin User"
  }'
```

Then manually promote user to ADMIN in database:
```bash
mysql -u root -p manga_db
UPDATE User SET role='ADMIN' WHERE email='admin@example.com';
EXIT;
```

### Create Sample Manga

```bash
# You'll need the JWT token from registration above
curl -X POST http://localhost:3000/api/manga \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Death Note",
    "description": "A psychological thriller about supernatural powers",
    "author": "Tsugumi Ohba",
    "coverImage": "https://example.com/cover.jpg"
  }'
```

### Create Sample Chapter

```bash
curl -X POST http://localhost:3000/api/chapters \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "mangaId": "MANGA_ID_FROM_ABOVE",
    "title": "Chapter 1 - The Beginning",
    "content": "Chapter content here",
    "orderIndex": 1
  }'
```

## API Documentation

See [README.md](./README.md) for complete API documentation including:
- All available endpoints
- Request/response formats
- Access control rules
- Error handling

See [copilot-instructions.md](./.github/copilot-instructions.md) for setup guide.

## Project Structure

```
src/
├── app/
│   └── api/              # API routes
│       ├── auth/         # Authentication endpoints
│       ├── users/        # User profile
│       ├── subscriptions/ # Subscription management
│       ├── manga/        # Manga management
│       └── chapters/     # Chapter management
├── lib/
│   ├── jwt.ts           # JWT utilities
│   ├── password.ts      # Password hashing
│   ├── prisma.ts        # Prisma client
│   ├── response.ts      # Response formatting
│   └── middleware.ts    # Auth middleware
└── styles/              # Tailwind config

prisma/
└── schema.prisma        # Database schema
```

## Available Commands

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm start         # Start production server
npm run lint      # Run ESLint

# Database commands
npx prisma migrate dev    # Create and run migration
npx prisma studio         # Open database GUI
npx prisma generate       # Generate Prisma Client types
```

## Troubleshooting

### Issue: Cannot connect to database
```bash
# Check your DATABASE_URL in .env.local
# Ensure MySQL service is running
# Verify credentials and host/port
mysql -u root -p -h localhost -P 3306 manga_db
```

### Issue: Prisma Client not found
```bash
npx prisma generate
```

### Issue: Build errors
```bash
# Clear build cache and rebuild
rm -rf .next
npm run build
```

## Security Checklist for Production

- [ ] Change `JWT_SECRET` to a strong, random value
- [ ] Change `NEXTAUTH_SECRET` to a strong, random value
- [ ] Enable HTTPS on your domain
- [ ] Set `NODE_ENV=production`
- [ ] Use environment variables for sensitive data
- [ ] Enable CORS if needed
- [ ] Add rate limiting middleware
- [ ] Enable database backups
- [ ] Review and test auth flows
- [ ] Add logging and monitoring

## Deployment Options

### Vercel (Recommended for Next.js)
1. Push code to GitHub
2. Connect project on Vercel
3. Set environment variables
4. Deploy

### Other Options
- Railway
- Render
- DigitalOcean
- AWS Amplify
- Heroku
- Azure Static Web Apps

## Need Help?

- Check [README.md](./README.md) for API documentation
- Check [.github/copilot-instructions.md](./.github/copilot-instructions.md) for setup details
- Review Prisma docs: https://www.prisma.io/docs
- Check Next.js docs: https://nextjs.org/docs

## What's Next?

1. Set up your MySQL database
2. Run migrations
3. Test API endpoints
4. Build frontend application
5. Add additional features
6. Deploy to production

Happy coding! 🚀
