# Manga Platform - API Endpoints Reference

## Quick Reference: All Available API Endpoints

### 1. Authentication

#### Register New User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "name": "John Doe"
}

Response: 201 Created
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {...},
    "token": "JWT_TOKEN"
  }
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "token": "JWT_TOKEN"
  }
}
```

---

### 2. User Profile

#### Get Current User Profile
```
POST /api/users/me
Authorization: Bearer JWT_TOKEN

Response: 200 OK
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER"
    },
    "subscription": {
      "id": "sub-id",
      "userId": "user-id",
      "plan": "FREE",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

---

### 3. Subscription Management

#### Get Current Subscription
```
GET /api/subscriptions/current
Authorization: Bearer JWT_TOKEN

Response: 200 OK
{
  "success": true,
  "data": {
    "subscription": {
      "id": "sub-id",
      "userId": "user-id",
      "plan": "FREE",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

#### Upgrade Subscription
```
PUT /api/subscriptions/current
Authorization: Bearer JWT_TOKEN
Content-Type: application/json

{
  "plan": "PREMIUM"
}

Response: 200 OK
{
  "success": true,
  "message": "Subscription upgraded successfully",
  "data": {
    "subscription": {
      "id": "sub-id",
      "userId": "user-id",
      "plan": "PREMIUM",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

---

### 4. Manga Management

#### List All Manga (with Pagination)
```
GET /api/manga?page=1
Authorization: Bearer JWT_TOKEN

Response: 200 OK
{
  "success": true,
  "data": {
    "mangas": [
      {
        "id": "manga-id",
        "title": "Death Note",
        "description": "Psychological thriller",
        "author": "Tsugumi Ohba",
        "coverImage": "url",
        "chapters": [...]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

#### Create Manga (Admin Only)
```
POST /api/manga
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "title": "Death Note",
  "description": "A supernatural psychological thriller",
  "author": "Tsugumi Ohba",
  "coverImage": "https://example.com/cover.jpg"
}

Response: 201 Created
{
  "success": true,
  "message": "Manga created successfully",
  "data": {
    "manga": {...}
  }
}
```

#### Get Manga Details
```
GET /api/manga/manga-id
Authorization: Bearer JWT_TOKEN

Response: 200 OK
{
  "success": true,
  "data": {
    "manga": {
      "id": "manga-id",
      "title": "Death Note",
      "description": "...",
      "author": "Tsugumi Ohba",
      "coverImage": "url",
      "chapters": [
        {
          "id": "chapter-id",
          "title": "Chapter 1",
          "orderIndex": 1
        }
      ]
    }
  }
}
```

---

### 5. Chapter Management

#### Get Chapters (with Subscription Check)
```
GET /api/chapters?mangaId=manga-id&page=1
Authorization: Bearer JWT_TOKEN

Query Parameters:
- mangaId (required): The manga ID
- page (optional): Page number, default = 1

Response: 200 OK (FREE user gets first 2 chapters only)
{
  "success": true,
  "data": {
    "chapters": [
      {
        "id": "chapter-id",
        "mangaId": "manga-id",
        "title": "Chapter 1",
        "content": "chapter content",
        "orderIndex": 1
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5,
      "isPreview": true  // true for FREE users, false for PREMIUM
    }
  }
}
```

#### Create Chapter (Admin Only)
```
POST /api/chapters
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "mangaId": "manga-id",
  "title": "Chapter 1 - The Beginning",
  "content": "Chapter content or image URLs",
  "orderIndex": 1
}

Response: 201 Created
{
  "success": true,
  "message": "Chapter created successfully",
  "data": {
    "chapter": {...}
  }
}
```

#### Get Chapter Details
```
GET /api/chapters/chapter-id
Authorization: Bearer JWT_TOKEN

Response: 200 OK (if user has access)
{
  "success": true,
  "data": {
    "chapter": {
      "id": "chapter-id",
      "mangaId": "manga-id",
      "title": "Chapter 1",
      "content": "chapter content",
      "orderIndex": 1,
      "manga": {...}
    }
  }
}

Response: 403 Forbidden (if chapter requires PREMIUM)
{
  "success": false,
  "error": "Access denied - Premium required for this chapter"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "message": "Additional context (optional)"
}
```

### Common Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK - Request successful | GET requests |
| 201 | Created - Resource created successfully | POST /register, /manga |
| 400 | Bad Request - Invalid input | Missing required fields |
| 401 | Unauthorized - Invalid/missing token | No auth header |
| 403 | Forbidden - Insufficient permissions | PREMIUM required, Admin only |
| 404 | Not Found - Resource doesn't exist | Invalid manga/chapter ID |
| 409 | Conflict - Resource already exists | Email already registered |
| 500 | Internal Server Error | Database error |

---

## Access Control Summary

| Action | FREE | PREMIUM | ADMIN |
|--------|------|---------|-------|
| List Manga | ✅ | ✅ | ✅ |
| View Chapters 1-2 | ✅ | ✅ | ✅ |
| View Chapters 3+ | ❌ | ✅ | ✅ |
| Get User Profile | ✅ | ✅ | ✅ |
| Get Subscription | ✅ | ✅ | ✅ |
| Upgrade Subscription | ✅ | ✅ | ✅ |
| Create Manga | ❌ | ❌ | ✅ |
| Create Chapter | ❌ | ❌ | ✅ |

---

## Testing with curl

### Complete Flow Example

```bash
# 1. Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123","name":"Test User"}'

# Save the returned TOKEN

# 2. Get Profile
curl -X POST http://localhost:3000/api/users/me \
  -H "Authorization: Bearer TOKEN"

# 3. Get Subscription
curl http://localhost:3000/api/subscriptions/current \
  -H "Authorization: Bearer TOKEN"

# 4. List Manga
curl http://localhost:3000/api/manga \
  -H "Authorization: Bearer TOKEN"

# 5. (As Admin) Create Manga
curl -X POST http://localhost:3000/api/manga \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"title":"My Manga","author":"Author Name"}'

# 6. (As Admin) Create Chapter
curl -X POST http://localhost:3000/api/chapters \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"mangaId":"MANGA_ID","title":"Ch 1","orderIndex":1}'

# 7. Get Chapter Details
curl http://localhost:3000/api/chapters/CHAPTER_ID \
  -H "Authorization: Bearer TOKEN"
```

---

## Frontend Integration Tips

1. **Store JWT Token**: Save token in localStorage or session storage
2. **Auth Header**: Always include `Authorization: Bearer TOKEN` for protected routes
3. **Token Refresh**: Tokens expire after 7 days, users need to login again
4. **Error Handling**: Check `success` field and handle error responses
5. **Pagination**: Always handle pagination for manga/chapters lists
6. **Rate Limiting**: Consider adding login attempt limiting in frontend

---

## Development Notes

- JWT tokens are valid for 7 days
- Passwords are hashed with bcryptjs (10 rounds)
- Soft deletes are used for data integrity
- All timestamps are in UTC ISO 8601 format
- Database uses IDs generated by Prisma (CUID format)
- FREE users are limited to chapters 1-2 preview

For more information, see [README.md](./README.md) and [GETTING_STARTED.md](./GETTING_STARTED.md)
