import { useState } from 'react';
import { User, Mail, Shield, Calendar, QrCode, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAnalytics } from '../hooks';
import { getInitials } from '../utils';
import { formatDate } from '../utils';

export function ProfilePage() {
  const { user } = useAuth();
  const { summary, loading } = useAnalytics();

  if (!user) return null;

  const initials = getInitials(user.firstName, user.lastName);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>

      {/* Avatar + info card */}
      <div className="card p-6">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {user.firstName} {user.lastName}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500 text-sm">{user.email}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Shield className="h-4 w-4 text-gray-400" />
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                user.role === 'Admin'
                  ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
                  : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
              }`}>
                {user.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="h-10 w-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
            <QrCode className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total QR Codes</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {loading ? '—' : (summary?.totalQrCodes ?? 0)}
            </p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="h-10 w-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Scans</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {loading ? '—' : (summary?.totalScans ?? 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Account details */}
      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Account Details</h3>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {[
            { label: 'First Name', value: user.firstName, icon: User },
            { label: 'Last Name', value: user.lastName, icon: User },
            { label: 'Email Address', value: user.email, icon: Mail },
            { label: 'Role', value: user.role, icon: Shield },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500">{label}</span>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Active QR breakdown */}
      {summary && (
        <div className="card p-6 space-y-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">QR Code Status</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Active</span>
              <span className="font-medium text-green-600">{summary.activeQrCodes}</span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: summary.totalQrCodes ? `${(summary.activeQrCodes / summary.totalQrCodes) * 100}%` : '0%' }}
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Inactive</span>
              <span className="font-medium text-gray-400">{summary.inactiveQrCodes}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
