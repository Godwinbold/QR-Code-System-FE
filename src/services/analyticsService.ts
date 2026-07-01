import api from './api';
import type { ApiResponse, AnalyticsSummary, DailyScan, TopQrCode } from '../types';

export const analyticsService = {
  getSummary: async () => {
    const res = await api.get<ApiResponse<AnalyticsSummary>>('/analytics/summary');
    return res.data;
  },
  getTotalScans: async () => {
    const res = await api.get<ApiResponse<number>>('/analytics/total-scans');
    return res.data;
  },
  getDailyScans: async (days = 30) => {
    const res = await api.get<ApiResponse<DailyScan[]>>(`/analytics/daily-scans?days=${days}`);
    return res.data;
  },
  getTopQrCodes: async (top = 10) => {
    const res = await api.get<ApiResponse<TopQrCode[]>>(`/analytics/top-qrcodes?top=${top}`);
    return res.data;
  },
};
