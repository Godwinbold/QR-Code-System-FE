import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, ScanLine, TrendingUp, Activity, Plus, ArrowRight } from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { useAuth } from '../contexts/AuthContext';
import type { AnalyticsSummary } from '../types';
import { DailyScansChart } from '../components/analytics/Charts';
import { Loader } from '../components/common/Loader';

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number | string; color: string }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.getSummary().then(res => {
      if (res.success) setSummary(res.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader size="lg" />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Good {getGreeting()}, {user?.firstName}! 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's what's happening with your QR codes.</p>
        </div>
        <Link to="/qrcodes/create" className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> New QR Code
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={QrCode} label="Total QR Codes" value={summary?.totalQrCodes ?? 0} color="bg-blue-600" />
        <StatCard icon={ScanLine} label="Total Scans" value={summary?.totalScans ?? 0} color="bg-green-600" />
        <StatCard icon={Activity} label="Active QR Codes" value={summary?.activeQrCodes ?? 0} color="bg-indigo-600" />
        <StatCard icon={TrendingUp} label="Inactive" value={summary?.inactiveQrCodes ?? 0} color="bg-gray-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Scan Activity (30 days)</h2>
            <Link to="/analytics" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {summary?.dailyScans?.length ? (
            <DailyScansChart data={summary.dailyScans} />
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">No scan data yet</div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Top QR Codes</h2>
          {summary?.topQrCodes?.length ? (
            <div className="space-y-3">
              {summary.topQrCodes.slice(0, 5).map((qr, i) => (
                <div key={qr.id} className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-400 w-5">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{qr.title}</p>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 mt-1">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, (qr.totalScans / (summary.topQrCodes[0]?.totalScans || 1)) * 100)}%` }} />
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">{qr.totalScans}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-gray-400">
              <QrCode className="h-10 w-10 mb-3 opacity-30" />
              <p className="text-sm">No QR codes yet</p>
              <Link to="/qrcodes/create" className="text-blue-600 text-sm hover:underline mt-2">Create your first one</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
