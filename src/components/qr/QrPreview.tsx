import { useState, useEffect } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { qrService } from '../../services/qrService';
import { downloadBlob } from '../../utils';

interface QrPreviewProps {
  qrId: string;
  title?: string;
  showDownload?: boolean;
}

export function QrPreview({ qrId, title, showDownload = true }: QrPreviewProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    qrService.getPreview(qrId)
      .then(res => { if (res.success) setImageSrc(res.data); else setError(true); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [qrId]);

  const handleDownload = async (format: 'png' | 'svg') => {
    setDownloading(true);
    try {
      const blob = await qrService.download(qrId, format);
      downloadBlob(blob, `${title ?? 'qrcode'}.${format}`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-52 h-52 bg-white rounded-2xl border border-gray-200 dark:border-gray-700 flex items-center justify-center shadow-sm overflow-hidden">
        {loading && (
          <div className="animate-spin h-8 w-8 rounded-full border-2 border-blue-500 border-t-transparent" />
        )}
        {error && !loading && (
          <div className="flex flex-col items-center text-gray-400">
            <RefreshCw className="h-8 w-8 mb-2" />
            <p className="text-xs">Failed to load</p>
          </div>
        )}
        {imageSrc && !loading && (
          <img src={imageSrc} alt={title ?? 'QR Code'} className="w-48 h-48 object-contain" />
        )}
      </div>

      {showDownload && !error && !loading && (
        <div className="flex gap-2">
          <button
            onClick={() => handleDownload('png')}
            disabled={downloading}
            className="btn-secondary flex items-center gap-1.5 text-sm"
          >
            <Download className="h-3.5 w-3.5" /> PNG
          </button>
          <button
            onClick={() => handleDownload('svg')}
            disabled={downloading}
            className="btn-secondary flex items-center gap-1.5 text-sm"
          >
            <Download className="h-3.5 w-3.5" /> SVG
          </button>
        </div>
      )}
    </div>
  );
}
