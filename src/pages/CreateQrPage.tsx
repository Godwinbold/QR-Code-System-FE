import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useQr } from '../contexts/QrContext';
import { useToast } from '../components/common/Toast';
import { QrGeneratorForm } from '../components/qr/QrGeneratorForm';
import type { QrType } from '../types';

export function CreateQrPage() {
  const { create } = useQr();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);

  const handleSubmit = async (
    title: string, description: string, qrType: QrType,
    payloadJson: string, isEncrypted: boolean
  ) => {
    setLoading(true);
    try {
      const qr = await create({ title, description, qrType, payloadJson, isEncrypted });
      success('QR code created successfully!');
      setCreated(true);
      setTimeout(() => navigate('/qrcodes'), 1500);
    } catch (err) {
      error(err instanceof Error ? err.message : 'Failed to create QR code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create QR Code</h1>
          <p className="text-gray-500 text-sm mt-0.5">Generate a new QR code with custom content</p>
        </div>
      </div>

      {created ? (
        <div className="card p-12 flex flex-col items-center text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">QR Code Created!</h2>
          <p className="text-gray-500 mt-2">Redirecting to your QR codes...</p>
        </div>
      ) : (
        <div className="card p-6">
          <QrGeneratorForm onSubmit={handleSubmit} isLoading={loading} />
        </div>
      )}
    </div>
  );
}
