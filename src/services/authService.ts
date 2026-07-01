import api from './api';
import type { AuthResponse, ApiResponse } from '../types';

export const authService = {
  register: async (data: { firstName: string; lastName: string; email: string; password: string }) => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return res.data;
  },
  login: async (data: { email: string; password: string }) => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return res.data;
  },
  refresh: async (token: string) => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/refresh', { token });
    return res.data;
  },
  logout: async (token: string) => {
    const res = await api.post('/auth/logout', { token });
    return res.data;
  },
};
