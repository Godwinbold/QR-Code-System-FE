import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { qrService } from '../services/qrService';
import type { QrCode, QrCodeCreateRequest, QrCodeUpdateRequest } from '../types';

interface QrContextType {
  qrCodes: QrCode[];
  isLoading: boolean;
  fetchAll: () => Promise<void>;
  create: (data: QrCodeCreateRequest) => Promise<QrCode>;
  update: (id: string, data: QrCodeUpdateRequest) => Promise<QrCode>;
  remove: (id: string) => Promise<void>;
}

const QrContext = createContext<QrContextType | null>(null);

export function QrProvider({ children }: { children: ReactNode }) {
  const [qrCodes, setQrCodes] = useState<QrCode[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await qrService.getAll();
      if (res.success) setQrCodes(res.data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const create = async (data: QrCodeCreateRequest) => {
    const res = await qrService.create(data);
    if (!res.success) throw new Error(res.message);
    setQrCodes(prev => [res.data, ...prev]);
    return res.data;
  };

  const update = async (id: string, data: QrCodeUpdateRequest) => {
    const res = await qrService.update(id, data);
    if (!res.success) throw new Error(res.message);
    setQrCodes(prev => prev.map(q => q.id === id ? res.data : q));
    return res.data;
  };

  const remove = async (id: string) => {
    const res = await qrService.delete(id);
    if (!res.success) throw new Error(res.message);
    setQrCodes(prev => prev.filter(q => q.id !== id));
  };

  return (
    <QrContext.Provider value={{ qrCodes, isLoading, fetchAll, create, update, remove }}>
      {children}
    </QrContext.Provider>
  );
}

export const useQr = () => {
  const ctx = useContext(QrContext);
  if (!ctx) throw new Error('useQr must be used within QrProvider');
  return ctx;
};
