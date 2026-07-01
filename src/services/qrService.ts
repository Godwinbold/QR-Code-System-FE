import api from './api';
import type { ApiResponse, QrCode, QrCodeCreateRequest, QrCodeUpdateRequest, ScanResponse } from '../types';

export const qrService = {
  getAll: async () => {
    const res = await api.get<ApiResponse<QrCode[]>>('/qrcodes');
    return res.data;
  },
  getById: async (id: string) => {
    const res = await api.get<ApiResponse<QrCode>>(`/qrcodes/${id}`);
    return res.data;
  },
  create: async (data: QrCodeCreateRequest) => {
    const res = await api.post<ApiResponse<QrCode>>('/qrcodes', data);
    return res.data;
  },
  update: async (id: string, data: QrCodeUpdateRequest) => {
    const res = await api.put<ApiResponse<QrCode>>(`/qrcodes/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete<ApiResponse<boolean>>(`/qrcodes/${id}`);
    return res.data;
  },
  download: async (id: string, format: 'png' | 'svg' = 'png') => {
    const res = await api.get(`/qrcodes/download/${id}?format=${format}`, { responseType: 'blob' });
    return res.data as Blob;
  },
  scan: async (data: { qrCodeId: string; deviceInfo?: string; userAgent?: string; ipAddress?: string; encryptionKey?: string }) => {
    const res = await api.post<ApiResponse<ScanResponse>>('/qrcodes/scan', data);
    return res.data;
  },
  decrypt: async (encryptedPayload: string, key: string) => {
    const res = await api.post<ApiResponse<string>>('/qrcodes/decrypt', { encryptedPayload, key });
    return res.data;
  },
  getPreview: async (id: string) => {
    const res = await api.get<ApiResponse<string>>(`/qrcodes/preview/${id}`);
    return res.data;
  },
};
