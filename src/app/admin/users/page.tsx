'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';
import { useApi } from '@/hooks/useApi';

interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  subscription?: {
    plan: 'FREE' | 'PREMIUM';
  };
  createdAt: string;
}

interface UsersResponse {
  users: User[];
}

export default function UsersPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, user } = useAuthContext();
  const { request, loading } = useApi();

  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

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

    async function fetchUsers() {
      setError('');
      const response = await request<UsersResponse>('/users');

      if (!isActive) {
        return;
      }

      if (response.success && response.data) {
        setUsers(response.data.users);
      } else {
        setError(response.error || 'Failed to load users');
      }
    }

    void fetchUsers();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, request, user]);

  if (authLoading || !isAuthenticated || user?.role !== 'ADMIN') {
    return <div className="text-center py-8">Loading...</div>;
  }

  const filteredUsers = users.filter((u) =>
    (u.name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link href="/admin" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Back to Admin Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">👥 Users Management</h1>
        <p className="text-slate-600">
          View and manage all users on your platform.
        </p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search users by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="text-sm text-blue-600 font-semibold">Total Users</div>
          <div className="text-3xl font-bold text-blue-700">{users.length}</div>
        </div>

        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="text-sm text-green-600 font-semibold">Premium Users</div>
          <div className="text-3xl font-bold text-green-700">
            {users.filter((u) => u.subscription?.plan === 'PREMIUM').length}
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="text-sm text-slate-600 font-semibold">Free Users</div>
          <div className="text-3xl font-bold text-slate-700">
            {users.filter((u) => u.subscription?.plan === 'FREE').length}
          </div>
        </div>

        <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
          <div className="text-sm text-orange-600 font-semibold">Admins</div>
          <div className="text-3xl font-bold text-orange-700">
            {users.filter((u) => u.role === 'ADMIN').length}
          </div>
        </div>
      </div>

      {/* Users Table */}
      {loading && users.length === 0 ? (
        <div className="text-center py-8">Loading users...</div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-slate-100 rounded-lg p-12 text-center">
          <p className="text-slate-600">No users found matching your search</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-100 border-b">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">
                    Subscription
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-3 text-sm text-slate-700">
                      <span className="font-semibold">{u.name || 'No name'}</span>
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {u.email}
                    </td>
                    <td className="px-6 py-3 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          u.role === 'ADMIN'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {u.role === 'ADMIN' ? '⭐ Admin' : 'User'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          u.subscription?.plan === 'PREMIUM'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {u.subscription?.plan === 'PREMIUM'
                          ? '👑 Premium'
                          : '🆓 Free'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {new Date(u.createdAt).toLocaleDateString('en-US')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
