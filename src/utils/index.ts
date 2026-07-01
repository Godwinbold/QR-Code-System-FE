import { QrType, QrTypeLabels } from '../types';

// Format a date nicely
export function formatDate(dateString: string, options?: Intl.DateTimeFormatOptions): string {
  return new Date(dateString).toLocaleDateString('en', {
    year: 'numeric', month: 'short', day: 'numeric',
    ...options,
  });
}

// Format relative time (e.g., "2 days ago")
export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(dateString);
}

// Truncate a string
export function truncate(str: string, maxLength = 50): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

// Build a readable string from a QR payload
export function summarizePayload(payloadJson: string, qrType: QrType): string {
  try {
    const payload = JSON.parse(payloadJson) as Record<string, unknown>;
    switch (qrType) {
      case QrType.Text: return truncate(String(payload.value ?? ''), 60);
      case QrType.Url: return String(payload.value ?? '');
      case QrType.Phone: return String(payload.value ?? '');
      case QrType.Email: return String(payload.value ?? '');
      case QrType.Contact: return String(payload.name ?? '');
      case QrType.Wifi: return `SSID: ${payload.ssid ?? ''}`;
      case QrType.Image: return truncate(String(payload.value ?? ''), 40);
      case QrType.Social: return `${payload.platform}: ${payload.username ?? payload.url ?? ''}`;
      case QrType.MultiContent: return `${(payload.items as unknown[])?.length ?? 0} items`;
      default: return 'Custom payload';
    }
  } catch {
    return 'Invalid payload';
  }
}

// Download a blob as a file
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Detect QR type from raw scanned string
export function detectQrTypeFromRaw(text: string): QrType {
  if (text.startsWith('http://') || text.startsWith('https://')) return QrType.Url;
  if (text.startsWith('tel:')) return QrType.Phone;
  if (text.startsWith('mailto:')) return QrType.Email;
  if (text.startsWith('WIFI:')) return QrType.Wifi;
  if (/^\+?\d{7,}$/.test(text.trim())) return QrType.Phone;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return QrType.Email;
  try {
    const p = JSON.parse(text) as { type?: string };
    if (p?.type) {
      const map: Record<string, QrType> = {
        text: QrType.Text, url: QrType.Url, phone: QrType.Phone,
        email: QrType.Email, contact: QrType.Contact, wifi: QrType.Wifi,
        image: QrType.Image, social: QrType.Social, multi: QrType.MultiContent,
      };
      return map[p.type] ?? QrType.CustomJson;
    }
  } catch { /* not JSON */ }
  return QrType.Text;
}

// Validate JSON string
export function isValidJson(str: string): boolean {
  try { JSON.parse(str); return true; } catch { return false; }
}

// Pretty-print JSON
export function prettyJson(str: string): string {
  try { return JSON.stringify(JSON.parse(str), null, 2); } catch { return str; }
}

// Build payload string for given QR type with field values
export function buildPayload(qrType: QrType, fields: Record<string, string>): string {
  switch (qrType) {
    case QrType.Text:   return JSON.stringify({ type: 'text',    value: fields.value });
    case QrType.Url:    return JSON.stringify({ type: 'url',     value: fields.value });
    case QrType.Phone:  return JSON.stringify({ type: 'phone',   value: fields.value });
    case QrType.Image:  return JSON.stringify({ type: 'image',   value: fields.value, alt: fields.alt });
    case QrType.Email:  return JSON.stringify({ type: 'email',   value: fields.value, subject: fields.subject, body: fields.body });
    case QrType.Wifi:   return JSON.stringify({ type: 'wifi',    ssid: fields.ssid, password: fields.password, security: fields.security || 'WPA' });
    case QrType.Contact:return JSON.stringify({ type: 'contact', name: fields.name, phone: fields.phone, email: fields.email, company: fields.company, website: fields.website });
    case QrType.Social: return JSON.stringify({ type: 'social',  platform: fields.platform, url: fields.url, username: fields.username });
    default:            return fields.json || '{}';
  }
}

// Generate initials from a name
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
}

// Color map by QR type
export const QrTypeColors: Record<QrType, { bg: string; text: string }> = {
  [QrType.Text]:         { bg: 'bg-gray-100 dark:bg-gray-800',       text: 'text-gray-700 dark:text-gray-300' },
  [QrType.Url]:          { bg: 'bg-blue-100 dark:bg-blue-900/30',     text: 'text-blue-700 dark:text-blue-400' },
  [QrType.Contact]:      { bg: 'bg-green-100 dark:bg-green-900/30',   text: 'text-green-700 dark:text-green-400' },
  [QrType.Email]:        { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400' },
  [QrType.Phone]:        { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' },
  [QrType.Wifi]:         { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400' },
  [QrType.Image]:        { bg: 'bg-pink-100 dark:bg-pink-900/30',     text: 'text-pink-700 dark:text-pink-400' },
  [QrType.Social]:       { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-400' },
  [QrType.MultiContent]: { bg: 'bg-teal-100 dark:bg-teal-900/30',     text: 'text-teal-700 dark:text-teal-400' },
  [QrType.CustomJson]:   { bg: 'bg-red-100 dark:bg-red-900/30',       text: 'text-red-700 dark:text-red-400' },
};
