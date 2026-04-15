'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';
import { useApi } from '@/hooks/useApi';

interface Manga {
  id: string;
  title: string;
  description?: string;
  author?: string;
  coverImage?: string;
}

interface MangaResponse {
  manga: Manga;
}

export default function EditMangaPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, loading: authLoading, user } = useAuthContext();
  const { request, loading } = useApi();

  const mangaId = params?.id as string;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    author: '',
    coverImage: '',
  });

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/manga');
    }
  }, [isAuthenticated, authLoading, user, router]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN' || !mangaId) {
      return;
    }

    let isActive = true;

    async function fetchMangaData() {
      setIsLoading(true);
      setError('');
      const response = await request<MangaResponse>(`/manga/${mangaId}`);

      if (!isActive) {
        return;
      }

      if (response.success && response.data) {
        setFormData({
          title: response.data.manga.title,
          description: response.data.manga.description || '',
          author: response.data.manga.author || '',
          coverImage: response.data.manga.coverImage || '',
        });
      } else {
        setError(response.error || 'Failed to load manga');
      }
      setIsLoading(false);
    }

    void fetchMangaData();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, mangaId, request, user]);

  if (authLoading || !isAuthenticated || user?.role !== 'ADMIN') {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading manga data...</div>;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

    if (!formData.title.trim()) {
      setError('Manga title is required');
      return;
    }

    const response = await request(`/manga/${mangaId}`, {
      method: 'PUT',
      body: {
        title: formData.title,
        description: formData.description || undefined,
        author: formData.author || undefined,
        coverImage: formData.coverImage || undefined,
      },
    });

    if (response.success) {
      setSuccessMessage('✅ Manga updated successfully!');
      setTimeout(() => {
        router.push('/admin/manage-manga');
      }, 2000);
    } else {
      setError(response.error || 'Failed to update manga');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/admin/manage-manga" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Back to Manage Manga
      </Link>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-2 text-slate-800">✏️ Edit Manga</h1>
        <p className="text-slate-600 mb-8">Update the manga information below.</p>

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
          {/* Title */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Manga Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Attack on Titan"
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
          </div>

          {/* Author */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Author
            </label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="e.g., Hajime Isayama"
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter manga description or synopsis..."
              rows={5}
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Cover Image URL */}
          <div>
            <label className="block text-slate-700 font-semibold mb-2">
              Cover Image URL
            </label>
            <input
              type="url"
              name="coverImage"
              value={formData.coverImage}
              onChange={handleChange}
              placeholder="https://example.com/cover.jpg"
              className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {formData.coverImage && (
              <div className="mt-4">
                <p className="text-sm text-slate-600 mb-2">Preview:</p>
                <img
                  src={formData.coverImage}
                  alt="Cover preview"
                  className="max-h-64 rounded border border-slate-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22300%22%3E%3Crect fill=%22%23e5e7eb%22 width=%22200%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%239ca3af%22%3EInvalid Image%3C/text%3E%3C/svg%3E';
                  }}
                />
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition"
            >
              {loading ? '⏳ Updating...' : '✅ Update Manga'}
            </button>
            <Link href="/admin/manage-manga" className="flex-1">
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
