import { useState, useEffect, useCallback } from 'react';
import { analyticsService } from '../services/analyticsService';
import { qrService } from '../services/qrService';
import type { AnalyticsSummary, QrCode } from '../types';

// Debounce hook
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

// Local storage hook
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [stored, setStored] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const toStore = value instanceof Function ? value(stored) : value;
      setStored(toStore);
      localStorage.setItem(key, JSON.stringify(toStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [stored, setValue] as const;
}

// Analytics hook
export function useAnalytics() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getSummary();
      if (res.success) setSummary(res.data);
      else setError(res.message);
    } catch {
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { summary, loading, error, refetch: fetch };
}

// Single QR code hook
export function useQrCode(id: string | undefined) {
  const [qrCode, setQrCode] = useState<QrCode | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    qrService.getById(id)
      .then(res => { if (res.success) setQrCode(res.data); else setError(res.message); })
      .catch(() => setError('Failed to load QR code'))
      .finally(() => setLoading(false));
  }, [id]);

  return { qrCode, loading, error };
}

// Pagination hook
export function usePagination<T>(items: T[], pageSize = 12) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const paginated = items.slice((page - 1) * pageSize, page * pageSize);

  const goTo = (p: number) => setPage(Math.min(Math.max(1, p), totalPages));
  const next = () => goTo(page + 1);
  const prev = () => goTo(page - 1);

  // Reset to page 1 when items change
  useEffect(() => setPage(1), [items.length]);

  return { page, totalPages, paginated, goTo, next, prev, hasNext: page < totalPages, hasPrev: page > 1 };
}

// Clipboard hook
export function useClipboard(timeout = 2000) {
  const [copied, setCopied] = useState(false);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), timeout);
    } catch {
      console.error('Failed to copy');
    }
  };

  return { copied, copy };
}
