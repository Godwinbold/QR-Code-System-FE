import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { QrProvider } from './contexts/QrContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/common/Toast';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { QrCodesPage } from './pages/QrCodesPage';
import { CreateQrPage } from './pages/CreateQrPage';
import { EditQrPage } from './pages/EditQrPage';
import { ScanPage } from './pages/ScanPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <QrProvider>
            <BrowserRouter>
              <Routes>
                {/* Public */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected */}
                <Route path="/dashboard"       element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/qrcodes"         element={<ProtectedRoute><QrCodesPage /></ProtectedRoute>} />
                <Route path="/qrcodes/create"  element={<ProtectedRoute><CreateQrPage /></ProtectedRoute>} />
                <Route path="/qrcodes/:id/edit" element={<ProtectedRoute><EditQrPage /></ProtectedRoute>} />
                <Route path="/scan"            element={<ProtectedRoute><ScanPage /></ProtectedRoute>} />
                <Route path="/analytics"       element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
                <Route path="/profile"         element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/settings"        element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

                {/* Fallbacks */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </BrowserRouter>
          </QrProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
