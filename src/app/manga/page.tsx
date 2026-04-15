'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function MangaPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuthContext();
  const { request, loading } = useApi();
  const [mangas, setMangas] = useState<Manga[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let isActive = true;

    async function fetchMangas() {
      setError('');
      const response = await request<MangaListResponse>(`/manga?page=${page}`);

      if (!isActive) {
        return;
      }

      if (response.success && response.data) {
        setMangas(response.data.mangas);
        setTotal(response.data.pagination.total);
        setTotalPages(response.data.pagination.totalPages);
      } else {
        setError(response.error || 'Мангыг авалтад алдаа гарлаа');
      }
    }

    void fetchMangas();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, page, request]);

  if (authLoading || !isAuthenticated) {
    return <div className="text-center py-8">Ачааллаж байна...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-slate-800">📚 Manga Library</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Мангыг олж байна...</div>
      ) : mangas.length === 0 ? (
        <div className="text-center py-8 text-slate-600">
          Дараа нь ямар ч манга байхгүй байна
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {mangas.map((manga) => (
              <Link key={manga.id} href={`/manga/${manga.id}`}>
                <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition cursor-pointer overflow-hidden h-full">
                  {manga.coverImage && (
                    <img
                      src={manga.coverImage}
                      alt={manga.title}
                      className="w-full h-48 object-cover bg-slate-200"
                    />
                  )}
                  <div className="p-4">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">
                      {manga.title}
                    </h2>
                    {manga.author && (
                      <p className="text-sm text-slate-600 mb-2">
                        ✍️ {manga.author}
                      </p>
                    )}
                    {manga.description && (
                      <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                        {manga.description}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      📖 {manga.chapters.length} бүлэг
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1 || loading}
                className="px-4 py-2 border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-50"
              >
                Өмнөх
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3 py-2 rounded ${
                      page === p
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages || loading}
                className="px-4 py-2 border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-50"
              >
                Дараа
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
