'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';
import { useApi } from '@/hooks/useApi';

interface Manga {
  id: string;
  title: string;
}

interface ChapterResponse {
  chapter: {
    id: string;
    title: string;
    mangaId: string;
    orderIndex: number;
  };
}

interface MangaListResponse {
  mangas: Manga[];
}

export default function AddChaptersPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, user } = useAuthContext();
  const { request, loading } = useApi();

  const [mangaList, setMangaList] = useState<Manga[]>([]);
  const [formData, setFormData] = useState({
    mangaId: '',
    title: '',
    content: '',
    orderIndex: '',
  });

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/manga');
    }
  }, [isAuthenticated, authLoading, user, router]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      return;
    }

    let isActive = true;

    async function fetchMangaList() {
      const response = await request<MangaListResponse>('/manga?page=1&limit=100');

      if (isActive && response.success && response.data) {
        setMangaList(response.data.mangas);
      }
    }

    void fetchMangaList();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, request, user]);

  if (authLoading || !isAuthenticated || user?.role !== 'ADMIN') {
    return <div className="text-center py-8">Loading...</div>;
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.mangaId) {
      setError('Please select a manga');
      return;
    }

    if (!formData.title.trim()) {
      setError('Chapter title is required');
      return;
    }

    const response = await request<ChapterResponse>('/chapters', {
      method: 'POST',
      body: {
        mangaId: formData.mangaId,
        title: formData.title,
        content: formData.content || undefined,
        orderIndex: parseInt(formData.orderIndex) || 1,
      },
    });

    if (response.success && response.data) {
      setSuccessMessage(`"${formData.title}" chapter has been added.`);
      setFormData({
        mangaId: formData.mangaId,
        title: '',
        content: '',
        orderIndex: '',
      });
    } else {
      setError(response.error || 'Failed to add chapter');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/admin" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Back to Admin Dashboard
      </Link>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-2 text-slate-800">📖 Add New Chapter</h1>
        <p className="text-slate-600 mb-8">Add a new chapter to an existing manga series.</p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Select Manga */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Select Manga *
            </label>
            <select
              name="mangaId"
              value={formData.mangaId}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            >
              <option value="">-- Choose a manga --</option>
              {mangaList.map((manga) => (
                <option key={manga.id} value={manga.id}>
                  {manga.title}
                </option>
              ))}
            </select>
          </div>

          {/* Chapter Title */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Chapter Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Chapter 1: The Beginning"
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
          </div>

          {/* Chapter Order */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Chapter Number / Order
            </label>
            <input
              type="number"
              name="orderIndex"
              value={formData.orderIndex}
              onChange={handleChange}
              placeholder="e.g., 1"
              min="1"
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Chapter Content */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Chapter Content
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Enter the chapter text / story content here..."
              rows={10}
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-sm"
            />
            <p className="text-xs text-slate-500 mt-2">
              Tip: You can paste manga text, panels description, or links here.
            </p>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition"
            >
              {loading ? '⏳ Adding Chapter...' : '✅ Add Chapter'}
            </button>
            <Link href="/admin" className="flex-1">
              <button
                type="button"
                className="w-full py-3 px-4 bg-slate-600 text-white rounded-lg hover:bg-slate-700 font-semibold transition"
              >
                Cancel
              </button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
