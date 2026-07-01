import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Edit, Trash2, Download, Eye, Shield, ToggleLeft, ToggleRight } from 'lucide-react';
import type { QrCode as QrCodeType } from '../../types';
import { QrTypeLabels } from '../../types';
import { qrService } from '../../services/qrService';
import { useToast } from '../common/Toast';

interface QrCardProps {
  qr: QrCodeType;
  onDelete: (id: string) => void;
  onToggle: (id: string, active: boolean) => void;
}

const typeColors: Record<number, string> = {
  0: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  1: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  2: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  3: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  4: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  5: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  6: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  7: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  8: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  9: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export function QrCard({ qr, onDelete, onToggle }: QrCardProps) {
  const { error, success } = useToast();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (format: 'png' | 'svg') => {
    setDownloading(true);
    try {
      const blob = await qrService.download(qr.id, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${qr.title}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      success(`Downloaded as ${format.toUpperCase()}`);
    } catch {
      error('Download failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={`card p-5 flex flex-col gap-4 transition-all hover:shadow-md ${!qr.isActive ? 'opacity-60' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">{qr.title}</h3>
            {qr.isEncrypted && <Shield className="h-4 w-4 text-amber-500 flex-shrink-0" title="Encrypted" />}
          </div>
          {qr.description && <p className="text-sm text-gray-500 mt-0.5 truncate">{qr.description}</p>}
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${typeColors[qr.qrType]}`}>
          {QrTypeLabels[qr.qrType]}
        </span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {qr.totalScans} scans</span>
        <span>{new Date(qr.createdAt).toLocaleDateString()}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1 border-t border-gray-100 dark:border-gray-800">
        <Link to={`/qrcodes/${qr.id}/edit`} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-blue-600 transition-colors" title="Edit">
          <Edit className="h-4 w-4" />
        </Link>
        <button onClick={() => handleDownload('png')} disabled={downloading} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-green-600 transition-colors" title="Download PNG">
          <Download className="h-4 w-4" />
        </button>
        <button onClick={() => onToggle(qr.id, !qr.isActive)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-yellow-600 transition-colors" title={qr.isActive ? 'Deactivate' : 'Activate'}>
          {qr.isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
        </button>
        <button onClick={() => onDelete(qr.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 hover:text-red-600 transition-colors ml-auto" title="Delete">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
