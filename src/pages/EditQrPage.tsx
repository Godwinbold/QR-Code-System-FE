import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useQr } from '../contexts/QrContext';
import { useToast } from '../components/common/Toast';
import { Loader } from '../components/common/Loader';
import type { QrCode, QrType } from '../types';
import { qrService } from '../services/qrService';

export function EditQrPage() {
  const { id } = useParams<{ id: string }>();
  const { update } = useQr();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [qr, setQr] = useState<QrCode | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [payload, setPayload] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!id) return;
    qrService.getById(id).then(res => {
      if (res.success) {
        setQr(res.data);
        setTitle(res.data.title);
        setDescription(res.data.description || '');
        setPayload(res.data.payloadJson);
        setIsActive(res.data.isActive);
      }
    }).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await update(id, { title, description, payloadJson: payload, isActive });
      success('QR code updated!');
      navigate('/qrcodes');
    } catch (err) {
      error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader size="lg" />;
  if (!qr) return <div className="card p-8 text-center text-gray-500">QR code not found</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit QR Code</h1>
      </div>

      <div className="card p-6 space-y-4">
        <div>
          <label className="label">Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label">Description</label>
          <input value={description} onChange={e => setDescription(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label">Payload JSON</label>
          <textarea value={payload} onChange={e => setPayload(e.target.value)} rows={8} className="input font-mono text-sm" />
        </div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="h-4 w-4 rounded" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
        </label>
        <div className="flex gap-3 pt-2">
          <button onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </div>
    </div>
  );
}
