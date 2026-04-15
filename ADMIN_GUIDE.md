# 🚀 Admin Dashboard Guide

## **For Admin Users Only**

The Admin Dashboard allows admin users to manage the manga platform and add content.

---

## ⭐ Admin Features

### 1️⃣ **Admin Dashboard** (`/admin`)
Admin users can access the dashboard by navigating to `/admin`. There are 4 main options:
- 📚 **Add New Manga** - Create new manga series
- ✏️ **Manage Manga** - View all manga, edit, delete
- 📖 **Add Chapters** - Add chapters to manga
- 📊 **Platform Statistics** - View platform analytics (coming soon)

---

## 📚 **Add New Manga** (`/admin/add-manga`)

### How to Add:
1. Go to `/admin/add-manga`
2. Fill in the manga information
3. **Required:**
   - ✅ Manga Title

4. **Optional:**
   - Author Name
   - Description
   - Cover Image URL

5. Click **Add Manga** to save

### Form Fields:
```
- Manga Title *        = "Attack on Titan"
- Author              = "Hajime Isayama"
- Description         = "Story about giants fighting..."
- Cover Image URL     = "https://example.com/image.jpg"
```

✅ On success, you'll be redirected to the manga detail page.

---

## ✏️ **Manage Manga** (`/admin/manage-manga`)

### How to View:
1. Go to `/admin/manage-manga`
2. All manga will be displayed as cards

### Actions:
- **View** - See manga details
- **Edit** - (Coming soon) Modify manga
- **Delete** - (Coming soon) Remove manga

---

## 📖 **Add Chapters** (`/admin/add-chapters`)

### How to Add Chapters:
1. Go to `/admin/add-chapters`
2. Select a manga from dropdown
3. Enter chapter information
4. Click **Add Chapter** to save

### Form Fields:
```
- Select Manga *          = (Dropdown)
- Chapter Title *         = "Chapter 1: The Beginning"
- Chapter Number          = 1
- Chapter Content         = (Long text)
```

---

## 🔐 **How to Grant Admin Role?**

Regular users are not admins by default. To grant admin access:

### **Via Database Query:**
```sql
UPDATE "User" SET "role" = 'ADMIN' WHERE email = 'admin@example.com';
```

### **Via Prisma Studio:**
```bash
npx prisma studio
```

---

## 🎯 **Admin Access Control**

Admin pages are protected:
- ✅ Admin user - Full access to all pages
- ❌ Regular user - Auto redirected to `/manga`

---

## 📝 **API Reference for Admins**

### Add Manga:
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

### Add Chapter:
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

1. **Cover Image URL** - Use HTTPS URLs for reliability
2. **Chapter Order** - Use positive numbers (1, 2, 3...)
3. **Description** - Can be multi-line
4. **Admin Only** - These pages require ADMIN role

---

## 🚀 **Workflow**

1. ✅ Add manga
2. ✅ Add chapters to manga
3. ✅ Users browse and read
4. 🔜 Edit/Delete functionality
5. 🔜 Platform statistics
