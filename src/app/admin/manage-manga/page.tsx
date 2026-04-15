'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';
import { useApi } from '@/hooks/useApi';

interface Manga {
  id: string;
  title: string;
  description?: string;
  author?: string;
  coverImage?: string;
  chapters: Array<{ id: string; title: string; orderIndex: number }>;
}

interface MangaListResponse {
  mangas: Manga[];
}

export default function ManageMangaPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, user } = useAuthContext();
  const { request, loading } = useApi();

  const [mangaList, setMangaList] = useState<Manga[]>([]);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

    async function fetchManga() {
      setError('');
      const response = await request<MangaListResponse>('/manga?page=1&limit=100');

      if (!isActive) {
        return;
      }

      if (response.success && response.data) {
        setMangaList(response.data.mangas);
      } else {
        setError(response.error || 'Failed to load manga');
      }
    }

    void fetchManga();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, request, user]);

  const handleDeleteManga = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    setDeletingId(id);
    const response = await request(`/manga/${id}`, {
      method: 'DELETE',
    });

    setDeletingId(null);

    if (response.success) {
      setMangaList((prev) => prev.filter((m) => m.id !== id));
      setError('');
    } else {
      setError(response.error || 'Failed to delete manga');
    }
  };

  if (authLoading || !isAuthenticated || user?.role !== 'ADMIN') {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link href="/admin" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Back to Admin Dashboard
      </Link>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">✏️ Manage Manga</h1>
          <p className="text-slate-600">Edit or delete manga series from your platform.</p>
        </div>
        <Link href="/admin/add-manga">
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
            + Add New Manga
          </button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {loading && mangaList.length === 0 ? (
        <div className="text-center py-8">Loading manga...</div>
      ) : mangaList.length === 0 ? (
        <div className="bg-slate-100 rounded-lg p-12 text-center">
          <p className="text-slate-600 mb-4">No manga found. Create your first manga!</p>
          <Link href="/admin/add-manga">
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
              + Add New Manga
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mangaList.map((manga) => (
            <div
              key={manga.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition"
            >
              {manga.coverImage && (
                <img
                  src={manga.coverImage}
                  alt={manga.title}
                  className="w-full h-48 object-cover bg-slate-200"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              )}
              <div className="p-4">
                <h2 className="text-lg font-bold text-slate-800 mb-2 line-clamp-2">
                  {manga.title}
                </h2>
                {manga.author && (
                  <p className="text-sm text-slate-600 mb-2">✍️ {manga.author}</p>
                )}
                {manga.description && (
                  <p className="text-sm text-slate-600 mb-3 line-clamp-3">
                    {manga.description}
                  </p>
                )}

                <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200">
                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded">
                    {manga.chapters.length} chapters
                  </span>
                </div>

                <div className="flex gap-2">
                  <Link href={`/manga/${manga.id}`} className="flex-1">
                    <button className="w-full py-2 px-3 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition">
                      View
                    </button>
                  </Link>
                  <Link href={`/admin/edit-manga/${manga.id}`} className="flex-1">
                    <button className="w-full py-2 px-3 bg-slate-400 text-white text-sm rounded hover:bg-slate-500 transition">
                      Edit
                    </button>
                  </Link>
                  <button
                    onClick={() => handleDeleteManga(manga.id, manga.title)}
                    disabled={deletingId === manga.id}
                    className="flex-1 py-2 px-3 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition disabled:opacity-50"
                  >
                    {deletingId === manga.id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
