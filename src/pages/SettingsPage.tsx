import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/common/Toast';
import { Settings, Moon, Sun, User, Shield } from 'lucide-react';

export function SettingsPage() {
  const { user } = useAuth();
  const { isDark, toggle } = useTheme();
  const { success } = useToast();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
        <Settings className="h-7 w-7 text-blue-600" /> Settings
      </h1>

      {/* Profile */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><User className="h-5 w-5" /> Profile</h2>
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold text-xl">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="inline-block mt-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-900 dark:text-white">Appearance</h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isDark ? <Moon className="h-5 w-5 text-indigo-500" /> : <Sun className="h-5 w-5 text-yellow-500" />}
            <div>
              <p className="font-medium text-gray-900 dark:text-white text-sm">{isDark ? 'Dark Mode' : 'Light Mode'}</p>
              <p className="text-xs text-gray-500">Toggle interface theme</p>
            </div>
          </div>
          <button onClick={toggle} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isDark ? 'bg-blue-600' : 'bg-gray-200'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDark ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* Security */}
      <div className="card p-6 space-y-3">
        <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><Shield className="h-5 w-5" /> Security</h2>
        <p className="text-sm text-gray-500">AES-256 encryption is available for sensitive QR codes. Enable it when creating a QR code to protect the payload content.</p>
        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <Shield className="h-4 w-4 text-green-600" />
          <p className="text-sm text-green-700 dark:text-green-400">JWT authentication with refresh token rotation is enabled</p>
        </div>
      </div>
    </div>
  );
}
