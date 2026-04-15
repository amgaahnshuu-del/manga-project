# Манга Үзэмжийн Платформ - Backend API

Next.js, TypeScript, Prisma болон MySQL ашигласан үзэмжийн манга уншихын платформын API.

## Онцлог

✅ **Хэрэглэгчийн Баталгаажуулалт**
- JWT баталгаажуулалтын үйлчилгээ
- bcryptjs ашигласан аюулгүй нууцлог шифрлээх
- 7 хоног хүчин төгөлдөр байх токены хугацаа

✅ **Үүрэг-Суурьтай Хэрэглээний Зохион Байгуулалт (RBAC)**
- Энгийн хэрэглэгчдэд зориулсан USER үүрэг
- Контент удирдлагад зориулсан ADMIN үүрэг

✅ **Үзэмжийн Систем**
- FREE түвшин: Эхний 2 бүлгийг урдчилан үзэх
- PREMIUM түвшин: Бүх бүлгүүдэд нэвтрэх

✅ **Контент Удирдлага**
- Хуудаслалттай манга жагсаалт
- Даралтын захиалгатай бүлгийн удирдлага
- Зөвхөн админ үүсгэлэг үйлчилгээ

✅ **МБаза**
- Prisma-р дамжин MySQL интеграцлаа
- Зөөлөн устгалын дэмжлэг
- Автоматлаг цаг хугацаа

## Хурдан Эхлүүлэлт

### Шаардлагатай Нөхцөлүүд
- Node.js 18+
- MySQL 8+
- npm эсвэл yarn

### Суулгалт

1. **Клон болон хамаарлыг суулгах**
```bash
cd manga-project
npm install
```

2. **Орчин тохируулба**
`.env.local` файл үүсгээрэй:
```env
DATABASE_URL="mysql://user:password@localhost:3306/manga_db"
JWT_SECRET="your-secret-key-here"
NODE_ENV=development
```

3. **Мазыг тохируулах**
```bash
# Мазыг үүсгэх ба нүүлгэх
npx prisma migrate dev --name init

# (Сонголтоор) Мазыг үзэх
npx prisma studio
```

4. **Хөгжүүлэлтийн сервер эхлүүлэх**
```bash
npm run dev
```

Сервер `http://localhost:3000` дээр ажиллана

## API Баримтжуулалт

### Баталгаажуулалтын Цэгүүд

#### Хэрэглэгчийг Бүртгүүлэх
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "name": "John Doe"
}
```

Хариу:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER"
    },
    "token": "jwt-token-here"
  }
}
```

#### Хэрэглэгч Нэвтрэх
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

### Хэрэглэгчийн Цэгүүд

#### Профайл авах
```http
POST /api/users/me
Authorization: Bearer jwt-token-here
```

### Үзэмжийн Цэгүүд

#### Одоогийн Үзэмжийг Авах
```http
GET /api/subscriptions/current
Authorization: Bearer jwt-token-here
```

#### Үзэмжийг Сайжруулах
```http
PUT /api/subscriptions/current
Authorization: Bearer jwt-token-here
Content-Type: application/json

{
  "plan": "PREMIUM"
}
```

### Манга Цэгүүд

#### Бүх Мангыг Жагсаалах (хуудаслалттай)
```http
GET /api/manga?page=1
Authorization: Bearer jwt-token-here
```

#### Манга Үүсгэх (Зөвхөн эмхээлэгч)
```http
POST /api/manga
Authorization: Bearer admin-jwt-token
Content-Type: application/json

{
  "title": "Manga Title",
  "description": "Description",
  "author": "Author Name",
  "coverImage": "https://image-url.com/cover.jpg"
}
```

#### Манга Дэлгэрэнгийг Авах
```http
GET /api/manga/manga-id
Authorization: Bearer jwt-token-here
```

### Бүлгийн Цэгүүд

#### Бүлгүүд авах (үзэмжийн шалгалт)
```http
GET /api/chapters?mangaId=manga-id&page=1
Authorization: Bearer jwt-token-here
```

Хэрэглээний дүрэм:
- FREE хэрэглэгчид: Зөвхөн эхний 2 бүлгүүд
- PREMIUM хэрэглэгчид: Бүх бүлгүүд

#### Бүлгүүдийг үүсгэх (Зөвхөн эмхээлэгч)
```http
POST /api/chapters
Authorization: Bearer admin-jwt-token
Content-Type: application/json

{
  "mangaId": "manga-id",
  "title": "Chapter 1",
  "content": "Chapter content or image links",
  "orderIndex": 1
}
```

#### Бүлгийн Дэлгэрэнгийг Авах
```http
GET /api/chapters/chapter-id
Authorization: Bearer jwt-token-here
```

## Мазын Дүрэмжүүлэлт

### Хэрэглэгч
- `id` (String, PRIMARY KEY)
- `email` (String, UNIQUE)
- `password` (String)
- `name` (String, сонголтоор)
- `role` (Enum: USER | ADMIN)
- `createdAt`, `updatedAt`, `deletedAt` (зөөлөн устгалт)

### Үзэмж
- `id` (String, PRIMARY KEY)
- `userId` (String, FOREIGN KEY, UNIQUE)
- `plan` (Enum: FREE | PREMIUM)
- Зөөлөн устгалтын үе цаг

### Манга
- `id` (String, PRIMARY KEY)
- `title`, `description`, `author`, `coverImage`
- Зөөлөн устгалтын үе цаг

### Бүлгүүд
- `id` (String, PRIMARY KEY)
- `mangaId` (FOREIGN KEY)
- `title`, `content`, `orderIndex`
- UNIQUE сурдалын (mangaId, orderIndex)
- Зөөлөн устгалтын үе цаг

## Хэрэглээний Зохион Байгуулалт

| Функц | FREE | PREMIUM | ADMIN |
|---------|------|---------|-------|
| Мангыг Жагсаалах | ✅ | ✅ | ✅ |
| Бүлгүүд 1-2 Үзэх | ✅ | ✅ | ✅ |
| Бүлгүүд 3+ Үзэх | ❌ | ✅ | ✅ |
| Манга Үүсгэх | ❌ | ❌ | ✅ |
| Бүлгүүд Үүсгэх | ❌ | ❌ | ✅ |

## Орчин Хувьсагчид

```env
DATABASE_URL=mysql://user:password@localhost:3306/manga_db
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

## Боломжтой Скриптүүд

```bash
npm run dev      # Хөгжүүлэлтийн сервер эхлүүлэх
npm run build    # Үйлдвэрлэлийнхэд бүтээх
npm start        # Үйлдвэрлэлтийн сервер эхлүүлэх
npm run lint     # ESLint ажиллуулах
npx prisma migrate dev --name init  # Нүүлгэлтүүдийг ажиллуулах
npx prisma studio                   # Prisma Studio GUI ээс нээх
```

## Төслийн Бүтэц

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── chapters/
│   │   ├── manga/
│   │   ├── subscriptions/
│   │   └── users/
│   ├── layout.tsx
│   └── page.tsx
└── lib/
    ├── jwt.ts
    ├── password.ts
    ├── prisma.ts
    ├── response.ts
    └── middleware.ts

prisma/
└── schema.prisma
```

## Аюулгүй Байдлын Онцлог

- ✅ bcryptjs-ээр нууцлог шифрлээх (10 давхар)
- ✅ 7 хоног хүчин төгөлдөр хугацаатай JWT баталгаажуулалт
- ✅ Үүрэг-суурьтай хэрэглээний зохион байгуулалт
- ✅ SQL оруулж орохоос сэргийлэх (Prisma ORM)
- ✅ Үзэмжийн суурьтай контент хэрэглээ
- ✅ Мазын бүрэлдэхүүний зөөлөн устгалт

## Дараагийн Алхмууд

1. MySQL мазыг тохируулах
2. `.env.local` файлыг мазын URL-аар тохируулах
3. `npx prisma migrate dev --name init` ажиллуулах
4. `npm run dev` дээр сервер эхлүүлэх
5. API цэгүүдийг Postman эсвэл curl-ээр сорих
6. Vercel эсвэл сонголтын платформуудад байршуулах
