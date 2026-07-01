import { useState } from 'react';
import { QrScanner } from '../components/qr/QrScanner';
import { PayloadViewer } from '../components/qr/PayloadViewer';
import { useToast } from '../components/common/Toast';
import { qrService } from '../services/qrService';
import type { ScanResponse } from '../types';
import { QrType } from '../types';
import { ScanLine, RotateCcw } from 'lucide-react';

export function ScanPage() {
  const { error } = useToast();
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [rawText, setRawText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async (text: string) => {
    setLoading(true);
    setRawText(text);

    // Try to parse as a QR system ID (UUID format)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(text.trim())) {
      try {
        const res = await qrService.scan({
          qrCodeId: text.trim(),
          userAgent: navigator.userAgent,
          deviceInfo: navigator.platform,
        });
        if (res.success && res.data) {
          setResult(res.data);
          setLoading(false);
          return;
        }
      } catch { /* fall through to raw display */ }
    }

    // Detect type from raw text
    const detected = detectType(text);
    setResult({ success: true, qrType: detected, data: buildData(detected, text) });
    setLoading(false);
  };

  const reset = () => { setResult(null); setRawText(null); };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ScanLine className="h-7 w-7 text-blue-600" /> QR Scanner
        </h1>
        <p className="text-gray-500 mt-1">Scan any QR code using your camera</p>
      </div>

      {!result ? (
        <div className="card p-6">
          <QrScanner onScan={handleScan} onError={error} />
          {loading && <p className="text-center text-sm text-gray-500 mt-4">Processing scan...</p>}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 dark:text-white">Scan Result</h2>
              <button onClick={reset} className="btn-secondary flex items-center gap-2 text-sm">
                <RotateCcw className="h-4 w-4" /> Scan Again
              </button>
            </div>
            <PayloadViewer qrType={result.qrType} data={result.data} />
          </div>
          {rawText && (
            <div className="card p-4">
              <p className="text-xs text-gray-400 mb-1">Raw Content</p>
              <p className="text-sm text-gray-600 dark:text-gray-300 font-mono break-all">{rawText}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function detectType(text: string): QrType {
  if (text.startsWith('http://') || text.startsWith('https://')) return QrType.Url;
  if (text.startsWith('tel:') || /^\+?\d{7,}$/.test(text.trim())) return QrType.Phone;
  if (text.startsWith('mailto:') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return QrType.Email;
  if (text.startsWith('WIFI:')) return QrType.Wifi;
  try { const p = JSON.parse(text); if (p.type) return QrType.CustomJson; } catch { /* not json */ }
  return QrType.Text;
}

function buildData(type: QrType, text: string) {
  if (type === QrType.Url) return { type: 'url', value: text };
  if (type === QrType.Phone) return { type: 'phone', value: text.replace('tel:', '') };
  if (type === QrType.Email) return { type: 'email', value: text.replace('mailto:', '') };
  try { return JSON.parse(text); } catch { return { type: 'text', value: text }; }
}
