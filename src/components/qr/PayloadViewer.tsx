import { Phone, Mail, Globe, MapPin, Wifi, Image as ImageIcon, User, ExternalLink } from 'lucide-react';
import { QrType } from '../../types';

interface PayloadViewerProps {
  qrType: QrType;
  data: unknown;
}

export function PayloadViewer({ qrType, data }: PayloadViewerProps) {
  if (!data) return <p className="text-gray-500">No data available</p>;

  const payload = typeof data === 'string' ? (() => { try { return JSON.parse(data); } catch { return { value: data }; } })() : data as Record<string, unknown>;

  switch (qrType) {
    case QrType.Text:
      return (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
          <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{String((payload as { value?: unknown }).value || data)}</p>
        </div>
      );

    case QrType.Url:
      return (
        <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <Globe className="h-5 w-5 text-blue-500 flex-shrink-0" />
          <a href={String((payload as { value?: unknown }).value)} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 break-all">
            {String((payload as { value?: unknown }).value)} <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
          </a>
        </div>
      );

    case QrType.Phone:
      return (
        <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <Phone className="h-5 w-5 text-green-500" />
          <a href={`tel:${(payload as { value?: unknown }).value}`} className="text-green-600 dark:text-green-400 font-medium hover:underline">
            {String((payload as { value?: unknown }).value)}
          </a>
        </div>
      );

    case QrType.Email: {
      const ep = payload as { value?: unknown; subject?: unknown; body?: unknown };
      return (
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl space-y-2">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-purple-500" />
            <a href={`mailto:${ep.value}${ep.subject ? `?subject=${ep.subject}` : ''}`} className="text-purple-600 dark:text-purple-400 hover:underline">{String(ep.value)}</a>
          </div>
          {ep.subject && <p className="text-sm text-gray-500 pl-8">Subject: {String(ep.subject)}</p>}
          {ep.body && <p className="text-sm text-gray-500 pl-8">{String(ep.body)}</p>}
        </div>
      );
    }

    case QrType.Contact: {
      const cp = payload as { name?: unknown; phone?: unknown; email?: unknown; company?: unknown; website?: unknown };
      return (
        <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white text-lg">{String(cp.name || '')}</p>
              {cp.company && <p className="text-sm text-gray-500">{String(cp.company)}</p>}
            </div>
          </div>
          {cp.phone && <a href={`tel:${cp.phone}`} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600"><Phone className="h-4 w-4" />{String(cp.phone)}</a>}
          {cp.email && <a href={`mailto:${cp.email}`} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600"><Mail className="h-4 w-4" />{String(cp.email)}</a>}
          {cp.website && <a href={String(cp.website)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600"><Globe className="h-4 w-4" />{String(cp.website)}</a>}
        </div>
      );
    }

    case QrType.Wifi: {
      const wp = payload as { ssid?: unknown; password?: unknown; security?: unknown };
      return (
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl space-y-2">
          <div className="flex items-center gap-3 mb-3">
            <Wifi className="h-5 w-5 text-orange-500" />
            <span className="font-semibold text-gray-900 dark:text-white">{String(wp.ssid)}</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Password: <code className="bg-white dark:bg-gray-800 px-2 py-0.5 rounded font-mono">{String(wp.password)}</code></p>
          <p className="text-sm text-gray-500">Security: {String(wp.security)}</p>
        </div>
      );
    }

    case QrType.Image: {
      const ip = payload as { value?: unknown; alt?: unknown };
      return (
        <div className="space-y-2">
          <img src={String(ip.value)} alt={String(ip.alt || 'QR Image')} className="rounded-xl max-w-full object-contain max-h-64 mx-auto" />
          <a href={String(ip.value)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-blue-600 hover:underline justify-center">
            <ExternalLink className="h-3.5 w-3.5" /> Open original
          </a>
        </div>
      );
    }

    case QrType.MultiContent: {
      const mp = payload as { title?: unknown; items?: unknown[] };
      return (
        <div className="space-y-3">
          {mp.title && <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{String(mp.title)}</h3>}
          {(mp.items || []).map((item, i) => (
            <PayloadViewer key={i} qrType={getTypeFromPayload(item as Record<string, unknown>)} data={item} />
          ))}
        </div>
      );
    }

    default:
      return (
        <pre className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-sm overflow-auto text-gray-700 dark:text-gray-300">
          {JSON.stringify(data, null, 2)}
        </pre>
      );
  }
}

function getTypeFromPayload(item: Record<string, unknown>): QrType {
  const map: Record<string, QrType> = {
    text: QrType.Text, url: QrType.Url, phone: QrType.Phone,
    email: QrType.Email, image: QrType.Image, social: QrType.Social,
    contact: QrType.Contact, wifi: QrType.Wifi,
  };
  return map[String(item.type)] ?? QrType.Text;
}
