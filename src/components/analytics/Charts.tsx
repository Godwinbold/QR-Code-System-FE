import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import type { DailyScan, TopQrCode } from '../../types';

interface DailyScansChartProps { data: DailyScan[]; }
export function DailyScansChart({ data }: DailyScansChartProps) {
  const formatted = data.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }) }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={formatted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
        <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
        <Line type="monotone" dataKey="count" name="Scans" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

interface TopQrChartProps { data: TopQrCode[]; }
export function TopQrCodesChart({ data }: TopQrChartProps) {
  const formatted = data.map(d => ({ name: d.title.length > 15 ? d.title.slice(0, 15) + '…' : d.title, scans: d.totalScans }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={formatted} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis type="number" tick={{ fontSize: 12, fill: '#6b7280' }} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} width={100} />
        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
        <Bar dataKey="scans" name="Scans" fill="#3b82f6" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
