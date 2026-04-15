# 🚀 Admin Dashboard Guide

## **Admin Эрхтэй Хэрэглэгчид Зөвхөн**

Admin Dashboard нь админ хэрэглэгчдэд манга платформыг удирдах хүндрэлүүдэнгээ өшөө авах боломж өгдөг.

---

## ⭐ Admin Features

### 1️⃣ **Admin Dashboard** (`/admin`)
Admin хэнийч гэрээ нэвтэрлээд өөрийн хаяг дээрээ явж болно. Тэнд 4 үндсэн сонголт байгаа:
- 📚 **Add New Manga** - Шинэ манга нэмүүлэх
- ✏️ **Manage Manga** - Бүх манга үзэх, засварлах, устгах
- 📖 **Add Chapters** - Манга руу бүлэг нэмүүлэх
- 📊 **Platform Statistics** - Платформын тоо баримтал (ирээдүй)

---

## 📚 **Add New Manga** (`/admin/add-manga`)

### Нэмэх Арга:
1. "/admin/add-manga" хуудсанд явж буй манга мэдээлэл оруулах
2. **Заавал оруулах:**
   - ✅ Манга нэр (Title)

3. **Сонголттой оруулах:**
   - Зохиолчийн нэр (Author)
   - Тайлбар (Description)
   - Нүүр зүүсийн URL (Cover Image)

4. **Add Manga** товч дарж хадгалах

### Form Fields:
```
- Manga Title *        = "Attack on Titan"
- Author              = "Hajime Isayama"
- Description         = "Story about giants fighting..."
- Cover Image URL     = "https://example.com/image.jpg"
```

✅ Амжилтгүү нэмэгдвэл манга дэлгэрэнгий хуудсанд шилжинэ.

---

## ✏️ **Manage Manga** (`/admin/manage-manga`)

### Үзэх Арга:
1. "/admin/manage-manga" хуудсанд явах
2. Бүх манга карт хэлбэрээр харагдана

### Үйлдлүүд:
- **View** - Манга дэлгэрэнгий үзэх
- **Edit** - (Ирээдүй) Манга өөрчлөх
- **Delete** - (Ирээдүй) Манга устгах

---

## 📖 **Add Chapters** (`/admin/add-chapters`)

### Бүлэг Нэмэх Арга:
1. "/admin/add-chapters" хуудсанд явах
2. Манга сонгох
3. Бүлэгний мэдээлэл оруулах
4. **Add Chapter** товч дарж хадгалах

### Form Fields:
```
- Select Manga *          = (Dropdown сонголт)
- Chapter Title *         = "Chapter 1: The Beginning"
- Chapter Number          = 1
- Chapter Content         = (Урт текст)
```

---

## 🔐 **Admin Role Хэрхэн Олгох?**

Ердээ бүх хэрэглэгч ADMIN биш. Admin эрх олгохын тулд:

### **Database дээр шууд:**
```sql
UPDATE "User" SET "role" = 'ADMIN' WHERE email = 'admin@example.com';
```

### **Prisma Studio ашигла:**
```bash
npx prisma studio
```

---

## 🎯 **Admin Access Control**

Admin хуудаснуудыг сонгомол:
- ✅ ADMIN эрхтэй хэрэглэгч - Бүх хуудас нээлттэй
- ❌ Ердийн хэрэглэгч - Auto redirect to `/manga`

---

## 📝 **API Reference for Admins**

### Манга нэмэх:
```bash
POST /api/manga
Authorization: Bearer <TOKEN>
Body:
{
  "title": "Manga Name",
  "description": "Description",
  "author": "Author Name",
  "coverImage": "URL"
}
```

### Бүлэг нэмэх:
```bash
POST /api/chapters
Authorization: Bearer <TOKEN>
Body:
{
  "mangaId": "manga-id",
  "title": "Chapter Title",
  "content": "Chapter content",
  "orderIndex": 1
}
```

---

## ⚡ **Tips**

1. **Cover Image URL** - Сайн ажиллахын тулд HTTPS URL ашигла
2. **Chapter Order** - 1, 2, 3... сөрөг тоо биш, эвлүүлэлтэй хийнэ
3. **Description** - Урт байж болно (Multi-line)
4. **Admin Only** - Энэ хуудаснуудад ADMIN эрх хэрэгтэй

---

## 🚀 **Next Steps**

- ✅ Манга давхсаа нэмэх
- ✅ Бүлэг нэмэх
- ✅ Хэрэглэгчид mange браузер дээр үзэх
- 🔜 Edit/Delete функц нэмэх
- 🔜 Statistics page
