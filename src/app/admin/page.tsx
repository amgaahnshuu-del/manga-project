'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';

export default function AdminPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, user } = useAuthContext();

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/manga');
    }
  }, [isAuthenticated, authLoading, user, router]);

  if (authLoading || !isAuthenticated || user?.role !== 'ADMIN') {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-2 text-slate-800">⭐ Admin Dashboard</h1>
      <p className="text-slate-600 mb-8">Welcome, {user?.name}! Manage your manga platform here.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Add Manga Card */}
        <Link href="/admin/add-manga">
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition cursor-pointer border-l-4 border-blue-600">
            <div className="text-4xl mb-4">📚</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Add New Manga</h2>
            <p className="text-slate-600">Create a new manga series with title, author, and description.</p>
            <div className="mt-4 text-blue-600 font-semibold">
              Get Started →
            </div>
          </div>
        </Link>

        {/* Manage Manga Card */}
        <Link href="/admin/manage-manga">
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition cursor-pointer border-l-4 border-green-600">
            <div className="text-4xl mb-4">✏️</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Manage Manga</h2>
            <p className="text-slate-600">Edit, delete, or view all manga series in your platform.</p>
            <div className="mt-4 text-green-600 font-semibold">
              Manage →
            </div>
          </div>
        </Link>

        {/* Add Chapters Card */}
        <Link href="/admin/add-chapters">
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition cursor-pointer border-l-4 border-purple-600">
            <div className="text-4xl mb-4">📖</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Add Chapters</h2>
            <p className="text-slate-600">Add new chapters to existing manga series.</p>
            <div className="mt-4 text-purple-600 font-semibold">
              Add Chapter →
            </div>
          </div>
        </Link>

        {/* Statistics Card */}
        <Link href="/admin/users">
          <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg shadow-lg p-8 text-white hover:shadow-xl transition cursor-pointer border-l-4 border-cyan-700">
            <div className="text-4xl mb-4">👥</div>
            <h2 className="text-2xl font-bold mb-2">Users Management</h2>
            <p className="opacity-90">View and manage all users on your platform.</p>
            <div className="mt-4 opacity-75 font-semibold">
              View Users →
            </div>
          </div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="mt-12 bg-blue-50 rounded-lg p-8 border border-blue-200">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">📝 Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link href="/admin/add-manga" className="block">
            <button className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold">
              + Add New Manga
            </button>
          </Link>
          <Link href="/admin/manage-manga" className="block">
            <button className="w-full py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold">
              📋 View All Manga
            </button>
          </Link>
          <Link href="/admin/add-chapters" className="block">
            <button className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold">
              + Add Chapter
            </button>
          </Link>
          <Link href="/admin/users" className="block">
            <button className="w-full py-3 px-4 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition font-semibold">
              👥 View Users
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
