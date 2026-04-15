'use client';

import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuthContext();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <nav className="bg-slate-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-xl font-bold">
            📚 Manga Reader
          </Link>

          <div className="flex gap-4 items-center">
            {isAuthenticated ? (
              <>
                <Link href="/manga" className="hover:text-slate-300 transition">
                  Manga
                </Link>
                <Link href="/profile" className="hover:text-slate-300 transition">
                  👤 Profile
                </Link>
                {user?.role === 'ADMIN' && (
                  <Link href="/admin" className="hover:text-slate-300 transition font-semibold text-yellow-400">
                    ⭐ Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-green-600 px-4 py-2 rounded hover:bg-green-700 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
