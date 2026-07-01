import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, QrCode as QrIcon } from 'lucide-react';
import { useQr } from '../contexts/QrContext';
import { QrCard } from '../components/qr/QrCard';
import { Loader } from '../components/common/Loader';
import { useToast } from '../components/common/Toast';
import { Modal } from '../components/common/Modal';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import { usePagination } from '../hooks';
import { QrTypeLabels, QrType } from '../types';

export function QrCodesPage() {
  const { qrCodes, isLoading, fetchAll, remove, update } = useQr();
  const { success, error } = useToast();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => { fetchAll(); }, []);

  const filtered = qrCodes.filter(q => {
    const matchSearch =
      q.title.toLowerCase().includes(search.toLowerCase()) ||
      (q.description?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchType = filterType === 'all' || String(q.qrType) === filterType;
    const matchStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && q.isActive) ||
      (filterStatus === 'inactive' && !q.isActive);
    return matchSearch && matchType && matchStatus;
  });

  const { page, totalPages, paginated, goTo, hasNext, hasPrev } = usePagination(filtered, 12);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await remove(deleteId);
      success('QR code deleted');
    } catch {
      error('Failed to delete QR code');
    } finally {
      setDeleteId(null);
    }
  };

  const handleToggle = async (id: string, active: boolean) => {
    const qr = qrCodes.find(q => q.id === id);
    if (!qr) return;
    try {
      await update(id, { title: qr.title, description: qr.description, payloadJson: qr.payloadJson, isActive: active });
      success(active ? 'QR code activated' : 'QR code deactivated');
    } catch {
      error('Failed to update QR code');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">QR Codes</h1>
          <p className="text-gray-500 mt-1">
            {filtered.length} of {qrCodes.length} QR codes
          </p>
        </div>
        <Link to="/qrcodes/create" className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> New QR Code
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search QR codes..."
          className="flex-1 min-w-48"
        />
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="input w-auto">
          <option value="all">All Types</option>
          {Object.entries(QrTypeLabels).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input w-auto">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <Loader size="lg" />
      ) : filtered.length === 0 ? (
        <div className="card p-16 flex flex-col items-center text-center">
          <QrIcon className="h-16 w-16 text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            {search ? 'No results found' : 'No QR codes yet'}
          </h3>
          <p className="text-gray-500 mb-6">
            {search ? 'Try a different search term or filter' : 'Create your first QR code to get started'}
          </p>
          {!search && (
            <Link to="/qrcodes/create" className="btn-primary">Create QR Code</Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paginated.map(qr => (
              <QrCard key={qr.id} qr={qr} onDelete={setDeleteId} onToggle={handleToggle} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={goTo}
            hasNext={hasNext}
            hasPrev={hasPrev}
          />
        </>
      )}

      {/* Delete confirm modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete QR Code" size="sm">
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          This will permanently delete the QR code and all its scan history. This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleDelete} className="btn-danger flex-1">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
