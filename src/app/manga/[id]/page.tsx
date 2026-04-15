'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';
import { useApi } from '@/hooks/useApi';

interface Chapter {
  id: string;
  title: string;
  content?: string;
  orderIndex: number;
}

interface Manga {
  id: string;
  title: string;
  description?: string;
  author?: string;
  coverImage?: string;
  chapters: Chapter[];
}

interface MangaDetailResponse {
  manga: Manga;
}

interface ChaptersResponse {
  chapters: Chapter[];
  pagination: {
    isPreview?: boolean;
  };
}

export default function MangaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, loading: authLoading } = useAuthContext();
  const { request, loading } = useApi();
  const [manga, setManga] = useState<Manga | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [error, setError] = useState('');
  const [isPreview, setIsPreview] = useState(false);

  const mangaId = params?.id as string;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (!isAuthenticated || !mangaId) {
      return;
    }

    let isActive = true;

    async function loadMangaPage() {
      setError('');
      const [mangaResponse, chaptersResponse] = await Promise.all([
        request<MangaDetailResponse>(`/manga/${mangaId}`),
        request<ChaptersResponse>(`/chapters?mangaId=${mangaId}&page=1`),
      ]);

      if (!isActive) {
        return;
      }

      if (mangaResponse.success && mangaResponse.data) {
        setManga(mangaResponse.data.manga);
      } else {
        setError(mangaResponse.error || 'Манга авалтад алдаа гарлаа');
      }

      if (chaptersResponse.success && chaptersResponse.data) {
        setChapters(chaptersResponse.data.chapters);
        setIsPreview(chaptersResponse.data.pagination.isPreview || false);
        setSelectedChapter(chaptersResponse.data.chapters[0] ?? null);
      } else {
        setError(chaptersResponse.error || 'Бүлгүүдийг авалтад алдаа гарлаа');
      }
    }

    void loadMangaPage();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, mangaId, request]);

  if (authLoading || !isAuthenticated) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (loading && !manga) {
    return <div className="text-center py-8">Loading manga...</div>;
  }

  if (!manga) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Manga not found'}</p>
          <Link href="/manga" className="text-blue-600 hover:underline">
            ← Back
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link href="/manga" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Back
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Manga Info */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6 sticky top-20">
            {manga.coverImage && (
              <img
                src={manga.coverImage}
                alt={manga.title}
                className="w-full h-64 object-cover rounded mb-4 bg-slate-200"
              />
            )}
            <h1 className="text-2xl font-bold text-slate-800 mb-2">{manga.title}</h1>
            {manga.author && (
              <p className="text-slate-600 mb-2">✍️ {manga.author}</p>
            )}
            {manga.description && (
              <p className="text-slate-600 text-sm mb-4">{manga.description}</p>
            )}
            {isPreview && (
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-3 py-2 rounded text-sm mb-4">
                👤 FREE user - Preview mode: only first 2 chapters available!
              </div>
            )}
          </div>
        </div>

        {/* Chapters and Content */}
        <div className="md:col-span-2">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {chapters.length === 0 ? (
            <div className="bg-white rounded-lg shadow-lg p-6 text-center text-slate-600">
              No chapters available
            </div>
          ) : (
            <>
              {/* Chapter List */}
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-slate-800 mb-4">📖 Chapters</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {chapters.map((chapter) => (
                    <button
                      key={chapter.id}
                      onClick={() => setSelectedChapter(chapter)}
                      className={`w-full text-left p-3 rounded transition ${
                        selectedChapter?.id === chapter.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <div className="font-semibold">{chapter.title}</div>
                      <div className="text-xs opacity-70">
                        Order: {chapter.orderIndex}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chapter Content */}
              {selectedChapter && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-slate-800 mb-4">
                    {selectedChapter.title}
                  </h2>
                  <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">
                    {selectedChapter.content || 'No content available for this chapter'}
                  </div>

                  {/* Navigation */}
                  <div className="flex justify-between mt-8 pt-8 border-t border-slate-200">
                    <button
                      onClick={() => {
                        const index = chapters.findIndex(
                          (c) => c.id === selectedChapter.id
                        );
                        if (index > 0) {
                          setSelectedChapter(chapters[index - 1]);
                        }
                      }}
                      disabled={
                        chapters.findIndex((c) => c.id === selectedChapter.id) === 0
                      }
                      className="px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-700 disabled:opacity-50"
                    >
                      ← Өмнөх бүлэг
                    </button>
                    <span className="text-slate-600">
                      {chapters.findIndex((c) => c.id === selectedChapter.id) + 1} /{' '}
                      {chapters.length}
                    </span>
                    <button
                      onClick={() => {
                        const index = chapters.findIndex(
                          (c) => c.id === selectedChapter.id
                        );
                        if (index < chapters.length - 1) {
                          setSelectedChapter(chapters[index + 1]);
                        }
                      }}
                      disabled={
                        chapters.findIndex((c) => c.id === selectedChapter.id) ===
                        chapters.length - 1
                      }
                      className="px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-700 disabled:opacity-50"
                    >
                      Дараа бүлэг →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
