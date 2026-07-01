import { useEffect, useState } from 'react';
import { analyticsService } from '../services/analyticsService';
import type { AnalyticsSummary } from '../types';
import { DailyScansChart, TopQrCodesChart } from '../components/analytics/Charts';
import { Loader } from '../components/common/Loader';
import { BarChart3 } from 'lucide-react';

export function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    setLoading(true);
    analyticsService.getSummary().then(res => {
      if (res.success) setSummary(res.data);
    }).finally(() => setLoading(false));
  }, [days]);

  if (loading) return <Loader size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-blue-600" /> Analytics
          </h1>
          <p className="text-gray-500 mt-1">Track your QR code performance</p>
        </div>
        <select value={days} onChange={e => setDays(Number(e.target.value))} className="input w-auto">
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total QR Codes', value: summary?.totalQrCodes ?? 0 },
          { label: 'Total Scans', value: summary?.totalScans ?? 0 },
          { label: 'Active Codes', value: summary?.activeQrCodes ?? 0 },
          { label: 'Inactive Codes', value: summary?.inactiveQrCodes ?? 0 },
        ].map(({ label, value }) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="card p-5">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Daily Scans</h2>
        {summary?.dailyScans?.length ? (
          <DailyScansChart data={summary.dailyScans} />
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400">No scan data for this period</div>
        )}
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Most Scanned QR Codes</h2>
        {summary?.topQrCodes?.length ? (
          <TopQrCodesChart data={summary.topQrCodes} />
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400">No data available</div>
        )}
      </div>
    </div>
  );
}
