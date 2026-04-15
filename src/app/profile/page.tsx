'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/contexts/AuthContext';
import { useApi } from '@/hooks/useApi';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface Subscription {
  id: string;
  plan: 'FREE' | 'PREMIUM';
  createdAt: string;
  updatedAt: string;
}

interface UserResponse {
  user: User;
}

interface SubscriptionResponse {
  subscription: Subscription;
}

interface UpgradeResponse {
  subscription: Subscription;
  message: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuthContext();
  const { request, loading } = useApi();
  const [userData, setUserData] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [upgrading, setUpgrading] = useState(false);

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

    async function loadProfileData() {
      setError('');
      const [profileResponse, subscriptionResponse] = await Promise.all([
        request<UserResponse>('/users/me', { method: 'POST' }),
        request<SubscriptionResponse>('/subscriptions/current'),
      ]);

      if (!isActive) {
        return;
      }

      if (profileResponse.success && profileResponse.data) {
        setUserData(profileResponse.data.user);
      } else {
        setError(profileResponse.error || 'Failed to load profile');
      }

      if (subscriptionResponse.success && subscriptionResponse.data) {
        setSubscription(subscriptionResponse.data.subscription);
      } else {
        setError(subscriptionResponse.error || 'Failed to load subscription');
      }
    }

    void loadProfileData();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, request]);

  const handleUpgradeSubscription = async () => {
    if (subscription?.plan === 'PREMIUM') {
      setError('You already have a PREMIUM subscription!');
      return;
    }

    setError('');
    setSuccessMessage('');
    setUpgrading(true);

    const response = await request<UpgradeResponse>('/subscriptions/current', {
      method: 'PUT',
      body: {
        plan: 'PREMIUM',
      },
    });

    setUpgrading(false);

    if (response.success && response.data) {
      setSubscription(response.data.subscription);
      setSuccessMessage('Congratulations! Successfully upgraded to PREMIUM! 🎉');
    } else {
      setError(response.error || 'Failed to update subscription');
    }
  };

  if (authLoading || !isAuthenticated) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (loading && !userData) {
    return <div className="text-center py-8">Loading profile...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link href="/manga" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Back
      </Link>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">👤 My Profile</h1>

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

        {/* User Information */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">ℹ️ User Information</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-600 font-semibold">Name:</span>
              <span className="text-slate-800">{userData?.name || 'N/A'}</span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-600 font-semibold">Email:</span>
              <span className="text-slate-800">{userData?.email || 'N/A'}</span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-600 font-semibold">Role:</span>
              <span className={`px-3 py-1 rounded text-white font-semibold ${
                userData?.role === 'ADMIN' ? 'bg-red-500' : 'bg-blue-500'
              }`}>
                {userData?.role === 'ADMIN' ? '⭐ ADMIN' : 'USER'}
              </span>
            </div>
          </div>
        </div>

        {/* Subscription Information */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">🎯 Subscription</h2>

          {subscription ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-600 font-semibold">Status:</span>
                <span className={`px-4 py-2 rounded text-white font-bold text-lg ${
                  subscription.plan === 'PREMIUM' ? 'bg-purple-600' : 'bg-slate-500'
                }`}>
                  {subscription.plan === 'PREMIUM' ? '👑 PREMIUM' : '🆓 FREE'}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-600 font-semibold">Started:</span>
                <span className="text-slate-800">
                  {new Date(subscription.createdAt).toLocaleDateString('en-US')}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-600 font-semibold">Last Updated:</span>
                <span className="text-slate-800">
                  {new Date(subscription.updatedAt).toLocaleDateString('en-US')}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-slate-600">Loading subscription information...</div>
          )}
        </div>

        {/* Benefits Comparison */}
        <div className="mb-8 bg-gradient-to-r from-slate-50 to-slate-100 p-6 rounded-lg border border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 mb-4">📊 Tier Comparison</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-700">Manga Browser</span>
              <div className="space-x-2">
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">FREE ✓</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">PREMIUM ✓</span>
              </div>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-700">Preview First 2 Chapters</span>
              <div className="space-x-2">
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">FREE ✓</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">PREMIUM ✓</span>
              </div>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-700">Read All Chapters</span>
              <div className="space-x-2">
                <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-sm">FREE ✗</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">PREMIUM ✓</span>
              </div>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-700">Early Access</span>
              <div className="space-x-2">
                <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-sm">FREE ✗</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">PREMIUM ✓</span>
              </div>
            </div>
          </div>
        </div>

        {/* Upgrade Button */}
        {subscription?.plan === 'FREE' && (
          <button
            onClick={handleUpgradeSubscription}
            disabled={upgrading}
            className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-purple-500 text-white font-bold rounded-lg hover:from-purple-700 hover:to-purple-600 transition disabled:opacity-50"
          >
            {upgrading ? 'Upgrading...' : '👑 Upgrade to PREMIUM'}
          </button>
        )}

        {subscription?.plan === 'PREMIUM' && (
          <div className="text-center py-4 px-4 bg-purple-100 text-purple-800 rounded-lg font-semibold">
            ✨ You are already a PREMIUM member! Full access to all content.
          </div>
        )}
      </div>
    </div>
  );
}
