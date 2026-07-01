import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, StopCircle } from 'lucide-react';

interface QrScannerProps {
  onScan: (result: string) => void;
  onError?: (error: string) => void;
}

export function QrScanner({ onScan, onError }: QrScannerProps) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = 'html5-qr-scanner';

  const start = async () => {
    setError(null);
    try {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          onScan(decodedText);
          stop();
        },
        undefined
      );
    } catch (err) {
      setScanning(false);
      const msg = err instanceof Error ? err.message : 'Camera access denied';
      setError(msg);
      onError?.(msg);
    }
  };

  const stop = async () => {
    if (scannerRef.current) {
      try { await scannerRef.current.stop(); } catch { /* ignore */ }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => { return () => { stop(); }; }, []);

  return (
    <div className="space-y-4">
      <div id={containerId} className={`w-full rounded-xl overflow-hidden bg-black aspect-square max-w-sm mx-auto ${!scanning ? 'hidden' : ''}`} style={{ minHeight: scanning ? 300 : 0 }} />

      {!scanning && (
        <div className="flex flex-col items-center justify-center aspect-square max-w-sm mx-auto bg-gray-100 dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600">
          <Camera className="h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500 text-sm">Camera will appear here</p>
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm text-center">{error}</p>
      )}

      <div className="flex justify-center">
        {scanning ? (
          <button onClick={stop} className="btn-danger flex items-center gap-2">
            <StopCircle className="h-4 w-4" /> Stop Scanner
          </button>
        ) : (
          <button onClick={start} className="btn-primary flex items-center gap-2">
            <Camera className="h-4 w-4" /> Start Scanner
          </button>
        )}
      </div>
    </div>
  );
}
